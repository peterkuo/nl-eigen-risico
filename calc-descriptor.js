'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "nl-eigen-risico",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "NL",
    "jurisdiction": "Netherlands (Rijksoverheid / Zorgverzekeringswet)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Rijksoverheid & Zorginstituut Nederland (Zorgverzekeringswet)",
    "officialUrl": "https://www.rijksoverheid.nl/onderwerpen/zorgverzekering/vraag-en-antwoord/eigen-risico-zorgverzekering",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Amsterdam",
    "sources": [
      "Rijksoverheid — Eigen risico zorgverzekering 2026 (Verplicht €385 voor 18+, vrijwillig +€0 t/m +€500 in stappen van €100 tot max €885, vrijstelling <18 jaar en huisarts).",
      "Zorginstituut Nederland — Basispakket & Eigen risico (Zorgverzekeringswet): vrijstellingen voor huisarts, verloskundige zorg, wijkverpleging en kinderen tot 18 jaar."
    ],
    "exclusions": [
      "Excludes statutory co-payments (eigen bijdrage) for specific medicines, maternity care, or medical aids.",
      "Excludes supplementary insurance (aanvullende verzekering) and healthcare allowance (zorgtoeslag)."
    ],
    "assumptions": [
      "All EUR amounts are computed in integer cents (1 EUR = 100 cents) with HALF_UP rounding to 2 decimal places.",
      "Eligible care costs represent annual basic-package (basispakket) care subject to eigen risico (excluding GP/huisarts, obstetric care, and district nursing)."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "nl-zvw-eigen-risico-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "nl2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "ageYears",
      "type": "integer",
      "min": "0",
      "max": "120",
      "default": "30",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "voluntaryAddonEur",
      "type": "enum",
      "options": [
        "0",
        "100",
        "200",
        "300",
        "400",
        "500"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "eligibleCareCostsEur",
      "type": "money",
      "min": "0",
      "max": "10000000",
      "default": "500.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "annualPremiumDiscountEur",
      "type": "money",
      "min": "0",
      "max": "500000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "nl2026": {
      "zero": "0",
      "adultAge": "18",
      "mandatoryCapCents": "38500",
      "voluntaryValidTable": {
        "0": "1",
        "100": "1",
        "200": "1",
        "300": "1",
        "400": "1",
        "500": "1"
      },
      "voluntaryCentsTable": {
        "0": "0",
        "100": "10000",
        "200": "20000",
        "300": "30000",
        "400": "40000",
        "500": "50000"
      }
    }
  },
  "nodes": [
    {
      "id": "guardAge",
      "op": "round.clamp",
      "args": [
        "$in.ageYears"
      ],
      "hardMin": "0",
      "hardMax": "120",
      "errorField": "ageYears"
    },
    {
      "id": "volValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.voluntaryValidTable",
        "$in.voluntaryAddonEur"
      ]
    },
    {
      "id": "guardVoluntary",
      "op": "round.clamp",
      "args": [
        "$n.volValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "voluntaryAddonEur"
    },
    {
      "id": "guardCareCosts",
      "op": "round.clamp",
      "args": [
        "$in.eligibleCareCostsEur"
      ],
      "hardMin": "0",
      "hardMax": "10000000",
      "errorField": "eligibleCareCostsEur"
    },
    {
      "id": "guardDiscount",
      "op": "round.clamp",
      "args": [
        "$in.annualPremiumDiscountEur"
      ],
      "hardMin": "0",
      "hardMax": "500000",
      "errorField": "annualPremiumDiscountEur"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "mandatoryCapVal",
      "op": "math.add",
      "args": [
        "$p.mandatoryCapCents",
        "$p.zero"
      ]
    },
    {
      "id": "isMinor",
      "op": "logic.lt",
      "args": [
        "$in.ageYears",
        "$p.adultAge"
      ],
      "requires": [
        "$n.guardAge"
      ]
    },
    {
      "id": "voluntaryRawCents",
      "op": "lookup.exact",
      "args": [
        "$p.voluntaryCentsTable",
        "$in.voluntaryAddonEur"
      ],
      "requires": [
        "$n.guardVoluntary"
      ]
    },
    {
      "id": "voluntaryRawCentsNum",
      "op": "math.add",
      "args": [
        "$n.voluntaryRawCents",
        "$p.zero"
      ]
    },
    {
      "id": "mandatoryDeductibleEur",
      "op": "logic.if",
      "args": [
        "$n.isMinor",
        "$n.zeroVal",
        "$n.mandatoryCapVal"
      ]
    },
    {
      "id": "voluntaryDeductibleEur",
      "op": "logic.if",
      "args": [
        "$n.isMinor",
        "$n.zeroVal",
        "$n.voluntaryRawCentsNum"
      ]
    },
    {
      "id": "totalDeductibleCapEur",
      "op": "math.add",
      "args": [
        "$n.mandatoryDeductibleEur",
        "$n.voluntaryDeductibleEur"
      ]
    },
    {
      "id": "outOfPocketEur",
      "op": "math.min",
      "args": [
        "$in.eligibleCareCostsEur",
        "$n.totalDeductibleCapEur"
      ],
      "requires": [
        "$n.guardCareCosts"
      ]
    },
    {
      "id": "rawInsurerPays",
      "op": "math.sub",
      "args": [
        "$in.eligibleCareCostsEur",
        "$n.outOfPocketEur"
      ],
      "requires": [
        "$n.guardCareCosts"
      ]
    },
    {
      "id": "insurerPaysEur",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.rawInsurerPays"
      ]
    },
    {
      "id": "baselineOutOfPocketEur",
      "op": "math.min",
      "args": [
        "$in.eligibleCareCostsEur",
        "$n.mandatoryDeductibleEur"
      ],
      "requires": [
        "$n.guardCareCosts"
      ]
    },
    {
      "id": "rawExtraOutOfPocket",
      "op": "math.sub",
      "args": [
        "$n.outOfPocketEur",
        "$n.baselineOutOfPocketEur"
      ]
    },
    {
      "id": "extraOutOfPocketEur",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.rawExtraOutOfPocket"
      ]
    },
    {
      "id": "isVoluntaryActive",
      "op": "logic.gt",
      "args": [
        "$n.voluntaryDeductibleEur",
        "$n.zeroVal"
      ]
    },
    {
      "id": "effectiveDiscountEur",
      "op": "logic.if",
      "args": [
        "$n.isVoluntaryActive",
        "$in.annualPremiumDiscountEur",
        "$n.zeroVal"
      ],
      "requires": [
        "$n.guardDiscount"
      ]
    },
    {
      "id": "rawNetExtraRisk",
      "op": "math.sub",
      "args": [
        "$n.voluntaryDeductibleEur",
        "$n.effectiveDiscountEur"
      ]
    },
    {
      "id": "netExtraRiskEur",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.rawNetExtraRisk"
      ]
    },
    {
      "id": "netAnnualSavingsEur",
      "op": "math.sub",
      "args": [
        "$n.effectiveDiscountEur",
        "$n.extraOutOfPocketEur"
      ]
    },
    {
      "id": "discountCoversVoluntary",
      "op": "logic.gte",
      "args": [
        "$n.effectiveDiscountEur",
        "$n.voluntaryDeductibleEur"
      ]
    },
    {
      "id": "isAlwaysAhead",
      "op": "logic.and",
      "args": [
        "$n.isVoluntaryActive",
        "$n.discountCoversVoluntary"
      ]
    },
    {
      "id": "notAlwaysAhead",
      "op": "logic.not",
      "args": [
        "$n.isAlwaysAhead"
      ]
    },
    {
      "id": "hasBreakEven",
      "op": "logic.and",
      "args": [
        "$n.isVoluntaryActive",
        "$n.notAlwaysAhead"
      ]
    },
    {
      "id": "rawBreakEvenCare",
      "op": "math.add",
      "args": [
        "$n.mandatoryDeductibleEur",
        "$n.effectiveDiscountEur"
      ]
    },
    {
      "id": "breakEvenCareEur",
      "op": "logic.if",
      "args": [
        "$n.hasBreakEven",
        "$n.rawBreakEvenCare",
        "$n.zeroVal"
      ]
    }
  ],
  "outputs": [
    {
      "id": "isMinor",
      "ref": "$n.isMinor",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "mandatoryDeductibleEur",
      "ref": "$n.mandatoryDeductibleEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "voluntaryDeductibleEur",
      "ref": "$n.voluntaryDeductibleEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalDeductibleCapEur",
      "ref": "$n.totalDeductibleCapEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "outOfPocketEur",
      "ref": "$n.outOfPocketEur",
      "type": "money",
      "primary": true
    },
    {
      "id": "insurerPaysEur",
      "ref": "$n.insurerPaysEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "baselineOutOfPocketEur",
      "ref": "$n.baselineOutOfPocketEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "extraOutOfPocketEur",
      "ref": "$n.extraOutOfPocketEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "netExtraRiskEur",
      "ref": "$n.netExtraRiskEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "netAnnualSavingsEur",
      "ref": "$n.netAnnualSavingsEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "isVoluntaryActive",
      "ref": "$n.isVoluntaryActive",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "isAlwaysAhead",
      "ref": "$n.isAlwaysAhead",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "breakEvenCareEur",
      "ref": "$n.breakEvenCareEur",
      "type": "money",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
