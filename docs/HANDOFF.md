# HANDOFF — nl-eigen-risico

- **Status**: `UPGRADED_v003` (Published legacy repo upgraded to `calculator-kit v1.2` + locked `v1.1.0-shell`)
- **Updated**: `2026-12-31`
- **Release**: `v003`
- **Shell**: `calculator-kit v1.2` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Test Profile**: `tools/test-profile.json` (`R219 confirmed v003`)
- **T1 Statutory Fixes**:
  - Added `€0` voluntary deductible tier (`0, 100, 200, 300, 400, 500` EUR -> `€385..€885` cap; previously snapped `0` to `100`).
  - Added `ageYears` input (`0..120`) and Dutch Zvw under-18 `€0.00` exemption (mandatory & voluntary deductible both `€0` when `ageYears < 18`).
  - Added exact `insurerPaysEur`, `annualPremiumDiscountEur` (exact annual EUR, eliminating monthly rounding drift), `netExtraRiskEur`, `netAnnualSavingsEur`, and `breakEvenCareEur`.
  - Replaced legacy hand-written `calc.js` with descriptor-compiled single engine (`tools/calculator-kit/descriptor.json` + 34 independent hand-calculated Oracles).
- **Hard Gates**: All 8/8 gates verified via `run-all-gates.mjs nl-eigen-risico`
- **Independent Jury 2.2 Audit**: `PASS` — **100/100** (Round 1, 0 P0 / 0 P1 / 0 P2)
