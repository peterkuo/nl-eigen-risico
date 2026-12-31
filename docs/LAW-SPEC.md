# LAW-SPEC: Netherlands 2026 Health Insurance Deductible (Eigen Risico — €385 / €885) (`nl-eigen-risico`)

## 1. Metadata & Effective Window
- **App Slug**: `nl-eigen-risico`
- **Jurisdiction**: Netherlands (NL — Rijksoverheid / Zorgverzekeringswet)
- **Statute / Scheme**: Zorgverzekeringswet (Zvw) — 2026 Mandatory Deductible €385 (Age >= 18), Optional Voluntary Add-On Up to +€500 (Max €885), & Exemptions (Under 18, GP / Huisarts, Maternity Care)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Rijksoverheid (Government of the Netherlands) | Eigen risico zorgverzekering 2026 (Verplicht €385; Vrijwillig +€100 t/m +€500 -> max €885; Vrijstellingen huisarts & <18 jaar) | https://www.rijksoverheid.nl/onderwerpen/zorgverzekering/vraag-en-antwoord/eigen-risico-zorgverzekering |
| S2 | Zorginstituut Nederland | Basispakket & Eigen risico (Zorgverzekeringswet) | https://www.zorginstituutnederland.nl/verzekerde-zorg/eigen-risico-en-eigen-bijdrage |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `ageYears` | integer | `0..120` | `30` | Insured persons `< 18` pay `€0` deductible (both mandatory and voluntary exempt). |
| `voluntaryAddonEur` | enum | `0` \| `100` \| `200` \| `300` \| `400` \| `500` | `0` | Voluntary extra deductible (`€0` to `€500` in `€100` steps; ignored when `ageYears < 18`). |
| `eligibleCareCostsEur` | number | `0.00..100000.00` | `500.00` | Annual basic-package medical costs subject to *eigen risico* (excludes GP / *huisarts*, obstetric/maternity care, district nursing). |
| `annualPremiumDiscountEur` | number | `0.00..5000.00` | `0.00` | Optional annual insurer discount for choosing a higher voluntary deductible (for break-even comparison; ignored when `voluntaryAddonEur == 0` or `ageYears < 18`). |

### 3.2 Core Statutory Constants (2026 Zvw, S1, S2)
1. **Mandatory Deductible (*verplicht eigen risico*)**: **`€385`** (age >= 18; **`€0`** for age < 18).
2. **Maximum Voluntary Add-On (*vrijwillig eigen risico*)**: **`€500`** -> Total maximum deductible = **`€885`** (`€0`, `+€100`, `+€200`, `+€300`, `+€400`, `+€500` steps).
3. **Exempt Care**: GP (*huisarts*), dental `< 18`, obstetric/maternity care (*verloskundige zorg*), and district nursing (*wijkverpleging*) do NOT consume *eigen risico*.

### 3.3 Exact Calculation Algorithm
```text
isMinor = (ageYears < 18)
mandatoryDeductibleEur = isMinor ? 0 : 385
voluntaryDeductibleEur = isMinor ? 0 : voluntaryAddonEur
totalDeductibleCapEur = mandatoryDeductibleEur + voluntaryDeductibleEur
outOfPocketEur = round2(min(eligibleCareCostsEur, totalDeductibleCapEur))
insurerPaysEur = round2(max(0, eligibleCareCostsEur - outOfPocketEur))
baselineOutOfPocketEur = round2(min(eligibleCareCostsEur, mandatoryDeductibleEur))
extraOutOfPocketEur = round2(max(0, outOfPocketEur - baselineOutOfPocketEur))
effectiveDiscountEur = (voluntaryDeductibleEur > 0) ? annualPremiumDiscountEur : 0
netExtraRiskEur = round2(max(0, voluntaryDeductibleEur - effectiveDiscountEur))
netAnnualSavingsEur = round2(effectiveDiscountEur - extraOutOfPocketEur)
breakEvenCareEur = (voluntaryDeductibleEur > 0 && effectiveDiscountEur < voluntaryDeductibleEur)
  ? round2(mandatoryDeductibleEur + effectiveDiscountEur)
  : 0
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Adult, €0 voluntary, €200 eligible care -> out-of-pocket €200.00, cap €385)**: `ageYears=30, voluntaryAddonEur=0, eligibleCareCostsEur=200, totalDeductibleCapEur=385, outOfPocketEur=200, insurerPaysEur=0` (S1).
2. **Case 2 (Adult, €0 voluntary, €1,000 hospital care -> capped at €385.00, insurer pays €615.00)**: `ageYears=30, voluntaryAddonEur=0, eligibleCareCostsEur=1000, totalDeductibleCapEur=385, outOfPocketEur=385, insurerPaysEur=615` (S1).
3. **Case 3 (Adult, +€500 max voluntary -> €885 cap; €1,500 care -> out-of-pocket €885.00, insurer pays €615.00)**: `ageYears=30, voluntaryAddonEur=500, eligibleCareCostsEur=1500, totalDeductibleCapEur=885, outOfPocketEur=885, insurerPaysEur=615` (S1).
4. **Case 4 (Child age 12, €1,000 hospital care -> €0.00 out-of-pocket)**: `ageYears=12, voluntaryAddonEur=0, eligibleCareCostsEur=1000, totalDeductibleCapEur=0, outOfPocketEur=0, insurerPaysEur=1000` (S1, S2).
5. **Case 5 (Adult, €0 eligible care because GP-only visit -> €0.00 out-of-pocket; +€500 voluntary with €200/yr discount -> €300 net max extra exposure)**: `ageYears=30, voluntaryAddonEur=500, eligibleCareCostsEur=0, annualPremiumDiscountEur=200, outOfPocketEur=0, netExtraRiskEur=300` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Netherlands 2026 Eigen Risico (€385 mandatory, +€500 voluntary -> €885 max, <18 and GP exemptions) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T3-B10 NL | `implementation-bug` | MISMATCH (HIGH): calc.js omits €0 voluntary tier (snapping 0 to 100 in Cases 1-2), lacks under-18 €0 exemption (Case 4), and omits insurerPaysEur. | S1, S2 |
| 2026-12-31 | calculator-kit v1.2 Upgrade | `verified-enacted-in-force` | Fixed all statutory discrepancies via descriptor-compiled single engine (added €0 voluntary tier, ageYears & under-18 €0 exemption, exact annualPremiumDiscountEur, insurerPaysEur, and 34 independent hand-calculated Oracles). | S1, S2 |
