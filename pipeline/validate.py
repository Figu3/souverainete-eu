#!/usr/bin/env python3
"""Validate material JSON files in data/processed/ against Pydantic schema."""

import json
import sys
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, field_validator, model_validator

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

VALID_CATEGORIES = {
    "battery_materials",
    "rare_earths",
    "electronics",
    "industrial",
    "pgm",
    "other_strategic",
}

# ISO 3166-1 alpha-2 codes (complete list) + OTHER sentinel
ISO_ALPHA2 = {
    "AF", "AX", "AL", "DZ", "AS", "AD", "AO", "AI", "AQ", "AG", "AR", "AM",
    "AW", "AU", "AT", "AZ", "BS", "BH", "BD", "BB", "BY", "BE", "BZ", "BJ",
    "BM", "BT", "BO", "BQ", "BA", "BW", "BV", "BR", "IO", "BN", "BG", "BF",
    "BI", "CV", "KH", "CM", "CA", "KY", "CF", "TD", "CL", "CN", "CX", "CC",
    "CO", "KM", "CG", "CD", "CK", "CR", "CI", "HR", "CU", "CW", "CY", "CZ",
    "DK", "DJ", "DM", "DO", "EC", "EG", "SV", "GQ", "ER", "EE", "SZ", "ET",
    "FK", "FO", "FJ", "FI", "FR", "GF", "PF", "TF", "GA", "GM", "GE", "DE",
    "GH", "GI", "GR", "GL", "GD", "GP", "GU", "GT", "GG", "GN", "GW", "GY",
    "HT", "HM", "VA", "HN", "HK", "HU", "IS", "IN", "ID", "IR", "IQ", "IE",
    "IM", "IL", "IT", "JM", "JP", "JE", "JO", "KZ", "KE", "KI", "KP", "KR",
    "KW", "KG", "LA", "LV", "LB", "LS", "LR", "LY", "LI", "LT", "LU", "MO",
    "MG", "MW", "MY", "MV", "ML", "MT", "MH", "MQ", "MR", "MU", "YT", "MX",
    "FM", "MD", "MC", "MN", "ME", "MS", "MA", "MZ", "MM", "NA", "NR", "NP",
    "NL", "NC", "NZ", "NI", "NE", "NG", "NU", "NF", "MK", "MP", "NO", "OM",
    "PK", "PW", "PS", "PA", "PG", "PY", "PE", "PH", "PN", "PL", "PT", "PR",
    "QA", "RE", "RO", "RU", "RW", "BL", "SH", "KN", "LC", "MF", "PM", "VC",
    "WS", "SM", "ST", "SA", "SN", "RS", "SC", "SL", "SG", "SX", "SK", "SI",
    "SB", "SO", "ZA", "GS", "SS", "ES", "LK", "SD", "SR", "SJ", "SE", "CH",
    "SY", "TW", "TJ", "TZ", "TH", "TL", "TG", "TK", "TO", "TT", "TN", "TR",
    "TM", "TC", "TV", "UG", "UA", "AE", "GB", "US", "UM", "UY", "UZ", "VU",
    "VE", "VN", "VG", "VI", "WF", "EH", "YE", "ZM", "ZW",
    "OTHER",  # sentinel for aggregated small producers
}

# ---------------------------------------------------------------------------
# Pydantic models
# ---------------------------------------------------------------------------


class Criticality(BaseModel):
    eu_strategic: bool
    supply_risk: float
    economic_importance: float

    @field_validator("supply_risk")
    @classmethod
    def supply_risk_range(cls, v: float) -> float:
        if not 1 <= v <= 5:
            raise ValueError(f"supply_risk must be 1-5, got {v}")
        return v

    @field_validator("economic_importance")
    @classmethod
    def economic_importance_range(cls, v: float) -> float:
        if not 1 <= v <= 5:
            raise ValueError(f"economic_importance must be 1-5, got {v}")
        return v


class Use(BaseModel):
    sector: str
    share_pct: float


class CountryProduction(BaseModel):
    country: str
    name: str
    tonnes: float
    share_pct: float

    @field_validator("country")
    @classmethod
    def valid_country_code(cls, v: str) -> str:
        if v not in ISO_ALPHA2:
            raise ValueError(f"Invalid country code: {v}")
        return v


class Production(BaseModel):
    year: int
    total_tonnes: float
    unit: str
    countries: list[CountryProduction]
    hhi: int
    source: str


class Supplier(BaseModel):
    country: str
    share_pct: float

    @field_validator("country")
    @classmethod
    def valid_country_code(cls, v: str) -> str:
        if v not in ISO_ALPHA2:
            raise ValueError(f"Invalid country code: {v}")
        return v


class EuDependency(BaseModel):
    import_reliance_pct: float
    main_suppliers: list[Supplier]
    source: str

    @field_validator("import_reliance_pct")
    @classmethod
    def import_reliance_range(cls, v: float) -> float:
        if not 0 <= v <= 100:
            raise ValueError(f"import_reliance_pct must be 0-100, got {v}")
        return v


class France(BaseModel):
    domestic_production: bool
    known_deposits: list[str]
    main_consumers: list[str]
    source: str


class DemandProjections(BaseModel):
    current_tonnes: float
    projected_2030_tonnes: float
    projected_2050_tonnes: float
    growth_factor: float
    driver: str
    source: str


class Material(BaseModel):
    id: str
    name: str
    symbol: str
    category: str
    criticality: Criticality
    uses: list[Use]
    production: Production
    eu_dependency: EuDependency
    france: France
    demand_projections: DemandProjections

    @field_validator("category")
    @classmethod
    def valid_category(cls, v: str) -> str:
        if v not in VALID_CATEGORIES:
            raise ValueError(f"Invalid category: {v}. Must be one of {VALID_CATEGORIES}")
        return v


# ---------------------------------------------------------------------------
# Sanity checks (beyond schema validation)
# ---------------------------------------------------------------------------


def sanity_checks(mat: Material, filename: str) -> list[str]:
    """Return a list of warning/error strings for sanity issues."""
    errors: list[str] = []

    # Filename matches id
    expected_id = Path(filename).stem
    if mat.id != expected_id:
        errors.append(f"Filename '{filename}' does not match id '{mat.id}' (expected '{expected_id}')")

    # Country production shares sum to 95-105%
    prod_sum = sum(c.share_pct for c in mat.production.countries)
    if not 95 <= prod_sum <= 105:
        errors.append(f"Production shares sum to {prod_sum:.1f}% (expected 95-105%)")

    # Uses shares sum to 95-105%
    uses_sum = sum(u.share_pct for u in mat.uses)
    if not 95 <= uses_sum <= 105:
        errors.append(f"Uses shares sum to {uses_sum:.1f}% (expected 95-105%)")

    # Import reliance range (already validated by Pydantic, but double-check)
    if not 0 <= mat.eu_dependency.import_reliance_pct <= 100:
        errors.append(f"Import reliance {mat.eu_dependency.import_reliance_pct}% out of range 0-100")

    # Supply risk range
    if not 1 <= mat.criticality.supply_risk <= 5:
        errors.append(f"Supply risk {mat.criticality.supply_risk} out of range 1-5")

    # Economic importance range
    if not 1 <= mat.criticality.economic_importance <= 5:
        errors.append(f"Economic importance {mat.criticality.economic_importance} out of range 1-5")

    # Growth factor consistency: projected_2050 / current should be within 0.5 of growth_factor
    dp = mat.demand_projections
    if dp.current_tonnes > 0:
        computed_factor = dp.projected_2050_tonnes / dp.current_tonnes
        if abs(computed_factor - dp.growth_factor) > 0.5:
            errors.append(
                f"Growth factor {dp.growth_factor} inconsistent with "
                f"projected_2050/current = {computed_factor:.2f} (tolerance 0.5)"
            )

    return errors


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------


def validate_file(filepath: Path) -> tuple[bool, list[str]]:
    """Validate a single JSON file. Returns (ok, errors)."""
    errors: list[str] = []

    # Load JSON
    try:
        with open(filepath) as f:
            data = json.load(f)
    except json.JSONDecodeError as e:
        return False, [f"Invalid JSON: {e}"]
    except OSError as e:
        return False, [f"Cannot read file: {e}"]

    # Pydantic validation
    try:
        mat = Material.model_validate(data)
    except Exception as e:
        return False, [f"Schema validation failed: {e}"]

    # Sanity checks
    errors.extend(sanity_checks(mat, filepath.name))

    return len(errors) == 0, errors


def main() -> None:
    # Resolve data directory relative to this script's location
    script_dir = Path(__file__).resolve().parent
    data_dir = script_dir.parent / "data" / "processed"

    if not data_dir.is_dir():
        print(f"Data directory not found: {data_dir}")
        sys.exit(1)

    json_files = sorted(data_dir.glob("*.json"))
    if not json_files:
        print(f"No JSON files found in {data_dir}")
        sys.exit(1)

    total = len(json_files)
    passed = 0
    failed = 0

    for fp in json_files:
        ok, errors = validate_file(fp)
        if ok:
            print(f"  \u2705 {fp.name}")
            passed += 1
        else:
            print(f"  \u274c {fp.name}")
            for err in errors:
                print(f"      - {err}")
            failed += 1

    print()
    print(f"Summary: {passed}/{total} valid, {failed} errors")
    sys.exit(0 if failed == 0 else 1)


if __name__ == "__main__":
    main()
