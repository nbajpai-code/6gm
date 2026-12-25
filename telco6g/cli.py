"""Command-line interface for telco6g (6G TCO/NPV & network slice ROI)."""

from __future__ import annotations

import argparse
import json
import sys
from typing import Sequence

from telco6g import __version__
from telco6g.economics import DeploymentAssumptions, model_6g_tco_and_npv
from telco6g.slicing import evaluate_slice_portfolio, sample_6g_slices


def main(argv: Sequence[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="telco6g-cli",
        description="6G Telecom Monetization: CapEx/OpEx TCO, NPV & Network Slice ROI CLI",
    )
    parser.add_argument("--version", action="version", version=f"telco6g-cli {__version__}")

    sub = parser.add_subparsers(dest="command")

    tco_p = sub.add_parser("tco", help="Model multi-year 6G CapEx/OpEx TCO, NPV, and payback")
    tco_p.add_argument("--sites", type=int, default=1000)
    tco_p.add_argument("--subscribers", type=int, default=1_500_000)
    tco_p.add_argument("--ai-savings-pct", type=float, default=22.0)

    sub.add_parser("slices", help="Evaluate enterprise 6G network slice portfolio margin & SLA credits")

    args = parser.parse_args(argv)
    if args.command == "tco":
        result = model_6g_tco_and_npv(
            DeploymentAssumptions(
                num_sites=args.sites,
                subscribers=args.subscribers,
                ai_ran_energy_savings_pct=args.ai_savings_pct,
            )
        )
    elif args.command == "slices":
        result = evaluate_slice_portfolio(sample_6g_slices())
    else:
        parser.print_help()
        return 0

    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
