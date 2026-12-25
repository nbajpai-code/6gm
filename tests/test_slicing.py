"""Tests for 6G network slice portfolio revenue and SLA penalty simulator."""

from __future__ import annotations

import pytest

from telco6g.slicing import evaluate_slice_portfolio, sample_6g_slices


def test_slice_portfolio_rollup_and_sla_penalty() -> None:
    report = evaluate_slice_portfolio(sample_6g_slices())
    assert report["slice_count"] == 3
    assert report["annual_sla_credits_usd"] > 0
    assert report["portfolio_gross_margin_percent"] > 50.0
    assert len(report["attestation_sha256"]) == 64

    report2 = evaluate_slice_portfolio(sample_6g_slices())
    assert report["attestation_sha256"] == report2["attestation_sha256"]


def test_empty_portfolio_rejected() -> None:
    with pytest.raises(ValueError):
        evaluate_slice_portfolio([])
