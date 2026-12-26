'use strict';

// Official Dutch Basisverzekering constants (2025-2026 Zorgverzekeringswet)
const MANDATORY_DEDUCTIBLE = 385;
const VOLUNTARY_TIERS = Object.freeze([100, 200, 300, 400, 500]);
const CHART_MIN_CARE = 0;
const CHART_MAX_CARE = 1100;

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function normalizeVoluntaryTier(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 500;
  let best = VOLUNTARY_TIERS[0];
  let bestDist = Infinity;
  for (const tier of VOLUNTARY_TIERS) {
    const dist = Math.abs(n - tier);
    if (dist < bestDist) {
      best = tier;
      bestDist = dist;
    }
  }
  return best;
}

function normalizeConfig(raw = {}) {
  const voluntaryExtra = normalizeVoluntaryTier(raw.voluntaryExtra ?? 500);
  const monthlyRaw = Number(raw.monthlyDiscount);
  const monthlyDiscount = Number.isFinite(monthlyRaw) ? round2(clamp(monthlyRaw, 0, 60)) : 18;
  const careRaw = Number(raw.expectedCare);
  const expectedCare = Number.isFinite(careRaw) ? Math.round(clamp(careRaw, 0, 2500)) : 250;
  const inspectRaw = Number(raw.inspectCare);
  const inspectCare = Number.isFinite(inspectRaw) ? Math.round(clamp(inspectRaw, CHART_MIN_CARE, CHART_MAX_CARE)) : 600;
  return {
    schemaVersion: 1,
    voluntaryExtra,
    monthlyDiscount,
    expectedCare,
    inspectCare
  };
}

function evaluateAtCare(care, config) {
  const cfg = normalizeConfig(config);
  const qualifyingCare = Math.max(0, Math.round(Number(care) || 0));
  const totalDeductible = MANDATORY_DEDUCTIBLE + cfg.voluntaryExtra;
  const annualDiscount = round2(cfg.monthlyDiscount * 12);

  const baselineDeductiblePaid = Math.min(qualifyingCare, MANDATORY_DEDUCTIBLE);
  const voluntaryDeductiblePaid = Math.min(qualifyingCare, totalDeductible);
  const extraDeductiblePaid = voluntaryDeductiblePaid - baselineDeductiblePaid;
  const voluntaryNetCost = round2(voluntaryDeductiblePaid - annualDiscount);
  const netSavings = round2(annualDiscount - extraDeductiblePaid);

  return {
    qualifyingCare,
    mandatoryDeductible: MANDATORY_DEDUCTIBLE,
    voluntaryExtra: cfg.voluntaryExtra,
    totalDeductible,
    annualDiscount,
    baselineDeductiblePaid,
    voluntaryDeductiblePaid,
    extraDeductiblePaid,
    voluntaryNetCost,
    netSavings
  };
}

function computeBreakEven(rawConfig = {}) {
  const config = normalizeConfig(rawConfig);
  const totalDeductible = MANDATORY_DEDUCTIBLE + config.voluntaryExtra;
  const annualDiscount = round2(config.monthlyDiscount * 12);
  const maxUpside = annualDiscount;
  const maxDownside = round2(config.voluntaryExtra - annualDiscount);

  let breakEvenCare;
  if (annualDiscount <= 0) {
    breakEvenCare = MANDATORY_DEDUCTIBLE;
  } else if (annualDiscount >= config.voluntaryExtra) {
    breakEvenCare = null; // Discount covers or exceeds all voluntary risk
  } else {
    breakEvenCare = round2(MANDATORY_DEDUCTIBLE + annualDiscount);
  }

  let paybackYears;
  if (maxDownside <= 0) {
    paybackYears = 0;
  } else if (annualDiscount <= 0) {
    paybackYears = Infinity;
  } else {
    paybackYears = round2(maxDownside / annualDiscount);
  }

  const expectedEval = evaluateAtCare(config.expectedCare, config);
  let status = 'even';
  if (expectedEval.netSavings > 10) status = 'save';
  else if (expectedEval.netSavings < -10) status = 'loss';

  // Exact vertices for crisp piecewise-linear SVG rendering
  const xs = new Set([CHART_MIN_CARE, MANDATORY_DEDUCTIBLE, totalDeductible, CHART_MAX_CARE]);
  if (breakEvenCare !== null && breakEvenCare >= CHART_MIN_CARE && breakEvenCare <= CHART_MAX_CARE) {
    xs.add(breakEvenCare);
  }
  for (let c = 0; c <= CHART_MAX_CARE; c += 100) xs.add(c);
  const sortedXs = [...xs].sort((a, b) => a - b);
  const points = sortedXs.map(c => {
    const ev = evaluateAtCare(c, config);
    return { care: c, netSavings: ev.netSavings };
  });

  return {
    config,
    mandatoryDeductible: MANDATORY_DEDUCTIBLE,
    totalDeductible,
    annualDiscount,
    maxUpside,
    maxDownside,
    breakEvenCare,
    paybackYears,
    expectedEval,
    status,
    points
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    MANDATORY_DEDUCTIBLE,
    VOLUNTARY_TIERS,
    CHART_MIN_CARE,
    CHART_MAX_CARE,
    normalizeConfig,
    evaluateAtCare,
    computeBreakEven
  };
}
