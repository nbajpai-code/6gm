"""Zero-dependency 6G Network Slice Portfolio Revenue & Gross Margin Simulator.

Models enterprise B2B network slices (URLLC Industrial, ISAC Sensing, AI-RAN
Edge Inference, NTN Satellite Backhaul) with SLA breach credits and SHA-256
attested financial rollups.
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import asdict, dataclass
from typing import Any, Dict, List, Sequence


@dataclass(frozen=True)
class NetworkSlice:
    slice_id: str
    category: str  # URLLC | ISAC | AI_EDGE | NTN
    enterprise_tenants: int
    monthly_fee_usd: float
    monthly_cost_per_tenant_usd: float
    sla_attainment_pct: float = 99.99
    sla_target_pct: float = 99.95


def evaluate_slice_portfolio(slices: Sequence[NetworkSlice]) -> Dict[str, Any]:
    """Compute annual revenue, SLA credits, gross margin, and SHA-256 attestation."""
    if not slices:
        raise ValueError("slices must not be empty")

    rows: List[Dict[str, Any]] = []
    total_rev = 0.0
    total_cost = 0.0
    total_credits = 0.0

    for sl in slices:
        annual_rev = sl.enterprise_tenants * sl.monthly_fee_usd * 12.0
        annual_cost = sl.enterprise_tenants * sl.monthly_cost_per_tenant_usd * 12.0
        # 10% SLA credit penalty when slice attainment falls below contracted target
        sla_breach = sl.sla_attainment_pct < sl.sla_target_pct
        credits = annual_rev * 0.10 if sla_breach else 0.0
        net_rev = annual_rev - credits
        margin_usd = net_rev - annual_cost
        margin_pct = (margin_usd / net_rev * 100.0) if net_rev > 0 else 0.0

        total_rev += net_rev
        total_cost += annual_cost
        total_credits += credits
        rows.append(
            {
                **asdict(sl),
                "sla_breach": sla_breach,
                "annual_net_revenue_usd": round(net_rev, 2),
                "annual_cost_usd": round(annual_cost, 2),
                "annual_gross_margin_usd": round(margin_usd, 2),
                "gross_margin_percent": round(margin_pct, 2),
            }
        )

    gross_margin_usd = total_rev - total_cost
    gross_margin_pct = (gross_margin_usd / total_rev * 100.0) if total_rev > 0 else 0.0

    core = {
        "slice_count": len(slices),
        "annual_net_revenue_usd": round(total_rev, 2),
        "annual_sla_credits_usd": round(total_credits, 2),
        "annual_cost_usd": round(total_cost, 2),
        "annual_gross_margin_usd": round(gross_margin_usd, 2),
        "portfolio_gross_margin_percent": round(gross_margin_pct, 2),
        "slices": rows,
    }
    canonical = json.dumps(core, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return {**core, "attestation_sha256": hashlib.sha256(canonical).hexdigest()}


def sample_6g_slices() -> List[NetworkSlice]:
    return [
        NetworkSlice("slice-urllc-factory", "URLLC", 40, 12_000.0, 4_200.0, 99.995, 99.99),
        NetworkSlice("slice-isac-smartcity", "ISAC", 25, 9_500.0, 3_500.0, 99.97, 99.95),
        NetworkSlice("slice-ai-edge", "AI_EDGE", 60, 15_000.0, 6_000.0, 99.90, 99.95),
    ]
