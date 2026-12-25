"""Tests for 6G Telecom TCO, NPV, and payback economics engine."""

from __future__ import annotations

import pytest

from telco6g.economics import DeploymentAssumptions, model_6g_tco_and_npv


def test_default_6g_deployment_reaches_positive_npv() -> None:
    res = model_6g_tco_and_npv()
    assert res["economically_viable"] is True
    assert res["npv_usd"] > 0
    assert res["payback_year"] is not None and res["payback_year"] <= 7
    assert len(res["yearly_cashflows"]) == 7


def test_ai_ran_energy_savings_reduces_tco() -> None:
    base = model_6g_tco_and_npv(DeploymentAssumptions(ai_ran_energy_savings_pct=0.0))
    ai_ran = model_6g_tco_and_npv(DeploymentAssumptions(ai_ran_energy_savings_pct=25.0))
    assert ai_ran["total_tco_usd"] < base["total_tco_usd"]
    assert ai_ran["npv_usd"] > base["npv_usd"]


def test_invalid_assumptions_rejected() -> None:
    with pytest.raises(ValueError):
        model_6g_tco_and_npv(DeploymentAssumptions(num_sites=0))
    with pytest.raises(ValueError):
        model_6g_tco_and_npv(DeploymentAssumptions(ai_ran_energy_savings_pct=95.0))
