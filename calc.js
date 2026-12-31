/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.nlEigenRisicoCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('nl-eigen-risico: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "nl-zvw-eigen-risico-2026",
    region: "NL",
    taxYear: 2026,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Rijksoverheid & Zorginstituut Nederland (Zorgverzekeringswet)",
    officialUrl: "https://www.rijksoverheid.nl/onderwerpen/zorgverzekering/vraag-en-antwoord/eigen-risico-zorgverzekering",
    currency: "EUR",
    timeZone: "Europe/Amsterdam"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'nl-eigen-risico-state-v2',
    mirrorV2: 'nl-eigen-risico-mirror-v2',
    optIn: 'nl-eigen-risico-optin-v2',
    optInGen: 'nl-eigen-risico-optingen-v2',
    lang: 'nl-eigen-risico-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "ageYears": "30",
  "voluntaryAddonEur": "0",
  "eligibleCareCostsEur": "500.00",
  "annualPremiumDiscountEur": "0.00"
});

  const PRESETS = Object.freeze({
  "adultStandard": {
    "ageYears": "30",
    "voluntaryAddonEur": "0",
    "eligibleCareCostsEur": "1000.00",
    "annualPremiumDiscountEur": "0.00"
  },
  "adultMaxVoluntary": {
    "ageYears": "30",
    "voluntaryAddonEur": "500",
    "eligibleCareCostsEur": "1500.00",
    "annualPremiumDiscountEur": "200.00"
  },
  "minorExempt": {
    "ageYears": "12",
    "voluntaryAddonEur": "0",
    "eligibleCareCostsEur": "1000.00",
    "annualPremiumDiscountEur": "0.00"
  },
  "gpOnlyHealthy": {
    "ageYears": "30",
    "voluntaryAddonEur": "500",
    "eligibleCareCostsEur": "0.00",
    "annualPremiumDiscountEur": "200.00"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeNlEigenRisico: evaluate,
    evaluateRuntimeWithDrafts
  });
});
