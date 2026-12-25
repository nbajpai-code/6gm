# Changelog

All notable changes to this project are documented in this file.

## [1.0.0] - 2026-12-25

### Added
- **6G TCO & NPV Modeler** (`telco6g/economics.py`): multi-year RAN CapEx/OpEx TCO, AI-RAN energy efficiency savings, adoption ramp cashflows, NPV, ROI, and payback calculation.
- **Network Slice Portfolio Simulator** (`telco6g/slicing.py`): URLLC/ISAC/AI-Edge/NTN tenant revenue, SLA breach credit modeling, gross margin rollup, and SHA-256 attestation.
- **Packaged CLI** (`telco6g-cli` via `pyproject.toml` and `telco6g/cli.py`): `--version`, `tco`, and `slices` commands.
- **CI & Automated Release Pipeline** (`.github/workflows/ci.yml`, `.github/workflows/release.yml`): JS validation + Ruff, Bandit, pytest, wheel/sdist build, clean install smoke test, `SHA256SUMS.txt`, and GitHub Release publishing.
- **Security Policy** (`SECURITY.md`).
