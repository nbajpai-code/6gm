"""Zero-dependency 6G Telecom CapEx/OpEx TCO, NPV, and Payback Modeler.

Models multi-year 6G deployment economics across macro/small-cell RAN rollout,
AI-RAN energy efficiency savings, spectrum fees, subscriber ARPU uplift, and
discounted cash flow (NPV & payback year).
"""

from __future__ import annotations

from dataclasses import asdict, dataclass
from typing import Any, Dict, List


@dataclass(frozen=True)
class DeploymentAssumptions:
    num_sites: int = 1000
    capex_per_site_usd: float = 180_000.0
    spectrum_fee_usd: float = 40_000_000.0
    annual_opex_per_site_usd: float = 28_000.0
    ai_ran_energy_savings_pct: float = 22.0
    subscribers: int = 1_500_000
    incremental_monthly_arpu_usd: float = 4.5
    discount_rate: float = 0.09
    horizon_years: int = 7


def model_6g_tco_and_npv(cfg: DeploymentAssumptions = DeploymentAssumptions()) -> Dict[str, Any]:
    """Run a multi-year 6G TCO, cashflow, NPV, and payback calculation."""
    if cfg.num_sites < 1 or cfg.horizon_years < 1:
        raise ValueError("num_sites and horizon_years must be >= 1")
    if not (0.0 <= cfg.ai_ran_energy_savings_pct <= 80.0):
        raise ValueError("ai_ran_energy_savings_pct must be between 0 and 80")

    initial_capex = cfg.num_sites * cfg.capex_per_site_usd + cfg.spectrum_fee_usd
    effective_annual_opex = (
        cfg.num_sites * cfg.annual_opex_per_site_usd * (1.0 - cfg.ai_ran_energy_savings_pct / 100.0)
    )
    annual_revenue = cfg.subscribers * cfg.incremental_monthly_arpu_usd * 12.0

    npv = -initial_capex
    cumulative = -initial_capex
    payback_year: int | None = None
    yearly_cashflows: List[Dict[str, float]] = []

    for year in range(1, cfg.horizon_years + 1):
        # Ramp adoption smoothly over years 1-3 (45%, 75%, 100%)
        adoption = 0.45 if year == 1 else (0.75 if year == 2 else 1.0)
        rev = annual_revenue * adoption
        net_cf = rev - effective_annual_opex
        discounted = net_cf / ((1.0 + cfg.discount_rate) ** year)
        npv += discounted
        cumulative += net_cf
        if payback_year is None and cumulative >= 0:
            payback_year = year
        yearly_cashflows.append(
            {
                "year": float(year),
                "adoption_factor": adoption,
                "revenue_usd": round(rev, 2),
                "opex_usd": round(effective_annual_opex, 2),
                "net_cashflow_usd": round(net_cf, 2),
                "cumulative_usd": round(cumulative, 2),
            }
        )

    total_opex = effective_annual_opex * cfg.horizon_years
    total_tco = initial_capex + total_opex
    roi_pct = ((cumulative) / initial_capex) * 100.0

    return {
        "assumptions": asdict(cfg),
        "initial_capex_usd": round(initial_capex, 2),
        "horizon_opex_usd": round(total_opex, 2),
        "total_tco_usd": round(total_tco, 2),
        "npv_usd": round(npv, 2),
        "roi_percent": round(roi_pct, 2),
        "payback_year": payback_year,
        "economically_viable": npv > 0,
        "yearly_cashflows": yearly_cashflows,
    }
