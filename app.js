'use strict';

const el = id => document.getElementById(id);
const storageKey = 'nl-eigen-risico.language';
const stateKey = 'nl-eigen-risico.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  voluntaryExtra: 500,
  monthlyDiscount: 18,
  expectedCare: 250,
  inspectCare: 600
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEuro(amount) {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded).toLocaleString('en-US');
  return (rounded < 0 ? '−€' : '€') + abs;
}

function formatSignedEuro(amount) {
  const rounded = Math.round(amount);
  if (rounded === 0) return '€0';
  const abs = Math.abs(rounded).toLocaleString('en-US');
  return (rounded > 0 ? '+€' : '−€') + abs;
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  for (const node of document.querySelectorAll('[data-tier-total]')) {
    node.textContent = t.tierTotal.replace('{total}', node.dataset.tierTotal);
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'nl-eigen-risico', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderChart(result) {
  const svg = el('breakEvenSvg');
  if (!svg) return;
  const W = 640;
  const H = 246;
  const pad = { top: 28, right: 20, bottom: 28, left: 56 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const minC = CHART_MIN_CARE;
  const maxC = CHART_MAX_CARE;
  const minY = Math.min(-450, Math.floor((-result.maxDownside - 50) / 100) * 100);
  const maxY = Math.max(300, Math.ceil((result.maxUpside + 50) / 100) * 100);

  const xOf = c => pad.left + ((clampCare(c) - minC) / (maxC - minC)) * plotW;
  const yOf = v => pad.top + (1 - (Math.min(maxY, Math.max(minY, v)) - minY) / (maxY - minY)) * plotH;
  const clampCare = c => Math.min(maxC, Math.max(minC, c));

  const nodes = [];
  const yZero = yOf(0);

  // Horizontal gridlines every €150 or €200
  const yStep = (maxY - minY) > 900 ? 200 : 150;
  for (let v = Math.ceil(minY / yStep) * yStep; v <= maxY; v += yStep) {
    const y = yOf(v);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: v === 0 ? '#576468' : '#dfe2dd',
      'stroke-width': v === 0 ? 1.5 : 1,
      'stroke-dasharray': v === 0 ? '4 4' : 'none'
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#576468', 'font-size': 11
    }, v === 0 ? '€0' : (v > 0 ? '+€' + v : '−€' + Math.abs(v))));
  }

  // X-axis labels
  for (let c = 0; c <= 1000; c += 200) {
    const x = xOf(c);
    nodes.push(svgEl('text', {
      x, y: H - 8, 'text-anchor': 'middle', fill: '#576468', 'font-size': 11
    }, '€' + c));
  }

  // Mandatory €385 and Total Deductible vertical lines
  const markers = [
    { val: MANDATORY_DEDUCTIBLE, label: '€385', anchor: 'end', dx: -4 },
    { val: result.totalDeductible, label: '€' + result.totalDeductible, anchor: 'start', dx: 4 }
  ];
  for (const m of markers) {
    const x = xOf(m.val);
    nodes.push(svgEl('line', {
      x1: x, y1: pad.top, x2: x, y2: H - pad.bottom,
      stroke: '#b6bcb5', 'stroke-width': 1, 'stroke-dasharray': '3 3'
    }));
    nodes.push(svgEl('text', {
      x: x + m.dx, y: 16, 'text-anchor': m.anchor,
      fill: '#576468', 'font-size': 11, 'font-weight': 600
    }, m.label));
  }

  // Shaded save / loss areas relative to yZero
  const savePts = result.points.map(p => {
    const x = xOf(p.care).toFixed(1);
    const y = yOf(Math.max(0, p.netSavings)).toFixed(1);
    return `${x},${y}`;
  });
  nodes.push(svgEl('polygon', {
    fill: '#1d5c63', 'fill-opacity': 0.14,
    points: `${xOf(minC).toFixed(1)},${yZero.toFixed(1)} ${savePts.join(' ')} ${xOf(maxC).toFixed(1)},${yZero.toFixed(1)}`
  }));

  const lossPts = result.points.map(p => {
    const x = xOf(p.care).toFixed(1);
    const y = yOf(Math.min(0, p.netSavings)).toFixed(1);
    return `${x},${y}`;
  });
  nodes.push(svgEl('polygon', {
    fill: '#a63429', 'fill-opacity': 0.12,
    points: `${xOf(minC).toFixed(1)},${yZero.toFixed(1)} ${lossPts.join(' ')} ${xOf(maxC).toFixed(1)},${yZero.toFixed(1)}`
  }));

  // Net savings polyline
  const linePts = result.points.map(p => `${xOf(p.care).toFixed(1)},${yOf(p.netSavings).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#1d5c63', 'stroke-width': 2.6,
    'stroke-linejoin': 'round', points: linePts
  }));

  // Break-even amber dot
  if (result.breakEvenCare !== null && result.breakEvenCare <= maxC) {
    const bx = xOf(result.breakEvenCare);
    nodes.push(svgEl('line', {
      x1: bx, y1: pad.top, x2: bx, y2: H - pad.bottom,
      stroke: '#e08a3c', 'stroke-width': 1.4, 'stroke-dasharray': '4 3'
    }));
    nodes.push(svgEl('circle', {
      cx: bx, cy: yZero, r: 5.5,
      fill: '#e08a3c', stroke: '#fffef9', 'stroke-width': 2
    }));
    nodes.push(svgEl('text', {
      x: bx, y: 16, 'text-anchor': 'middle',
      fill: '#9a5b13', 'font-size': 11, 'font-weight': 700
    }, '€' + Math.round(result.breakEvenCare)));
  }

  // Inspected care crosshair + ring
  const insp = evaluateAtCare(state.inspectCare, state);
  const ix = xOf(insp.qualifyingCare);
  const iy = yOf(insp.netSavings);
  nodes.push(svgEl('line', {
    x1: ix, y1: pad.top, x2: ix, y2: H - pad.bottom,
    stroke: '#1e2a2e', 'stroke-width': 1, 'stroke-opacity': 0.35
  }));
  nodes.push(svgEl('circle', {
    cx: ix, cy: iy, r: 5.5,
    fill: '#fffef9', stroke: '#1e2a2e', 'stroke-width': 2.4
  }));

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = computeBreakEven(state);
  state = result.config;

  const pill = el('statusPill');
  const statusMap = {
    save: t.statusSave,
    even: t.statusEven,
    loss: t.statusLoss
  };
  pill.dataset.status = result.status;
  pill.textContent = statusMap[result.status];

  el('breakEvenValue').textContent = result.breakEvenCare === null
    ? t.alwaysAhead
    : formatEuro(result.breakEvenCare);

  const expNet = result.expectedEval.netSavings;
  if (Math.abs(expNet) < 0.5) {
    el('expectedOutcome').textContent = t.expectedEven.replace('{care}', String(state.expectedCare));
  } else if (expNet > 0) {
    el('expectedOutcome').textContent = t.expectedSave
      .replace('{care}', String(state.expectedCare))
      .replace('{net}', '€' + Math.round(expNet));
  } else {
    el('expectedOutcome').textContent = t.expectedLoss
      .replace('{care}', String(state.expectedCare))
      .replace('{net}', '€' + Math.round(Math.abs(expNet)));
  }

  el('upsideSummary').textContent = t.upsideLabel.replace('{val}', String(Math.round(result.maxUpside)));
  if (result.maxDownside <= 0) {
    el('downsideSummary').textContent = t.downsideZero.replace('{extra}', String(state.voluntaryExtra));
  } else if (!Number.isFinite(result.paybackYears)) {
    el('downsideSummary').textContent = t.downsideNever.replace('{loss}', String(Math.round(result.maxDownside)));
  } else {
    el('downsideSummary').textContent = t.downsideRisk
      .replace('{loss}', String(Math.round(result.maxDownside)))
      .replace('{yrs}', result.paybackYears.toFixed(1));
  }

  for (const btn of document.querySelectorAll('[data-tier]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.tier) === state.voluntaryExtra));
  }
  for (const btn of document.querySelectorAll('[data-care]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.care) === state.expectedCare));
  }

  const discInput = el('discount');
  if (document.activeElement !== discInput) discInput.value = String(state.monthlyDiscount);
  el('discountRange').value = String(Math.min(35, state.monthlyDiscount));
  const pct = Math.round((result.annualDiscount / state.voluntaryExtra) * 100);
  el('discountAnnual').textContent = t.discountAnnual
    .replace('{yr}', String(Math.round(result.annualDiscount)))
    .replace('{pct}', String(pct))
    .replace('{extra}', String(state.voluntaryExtra));

  const careInput = el('care');
  if (document.activeElement !== careInput) careInput.value = String(state.expectedCare);
  el('careRange').value = String(Math.min(1100, state.expectedCare));

  // Inspector & breakdown
  el('inspectCare').value = String(state.inspectCare);
  el('inspectVal').textContent = formatEuro(state.inspectCare);

  const insp = evaluateAtCare(state.inspectCare, state);
  el('bdCare').textContent = formatEuro(insp.qualifyingCare);
  el('bdBaseline').textContent = formatEuro(insp.baselineDeductiblePaid);
  el('bdVoluntaryLabel').textContent = t.bdVoluntary.replace('{total}', String(insp.totalDeductible));
  el('bdVoluntary').textContent = formatEuro(insp.voluntaryNetCost);
  const bdNet = el('bdNet');
  bdNet.textContent = formatSignedEuro(insp.netSavings);
  bdNet.className = 'num ' + (insp.netSavings < 0 ? 'danger-text' : 'accent-text');

  renderChart(result);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-tier]')) {
  btn.onclick = () => {
    const tier = Number(btn.dataset.tier);
    const nextRes = computeBreakEven({ ...state, voluntaryExtra: tier });
    const insp = nextRes.breakEvenCare !== null ? Math.round(nextRes.breakEvenCare) : 385;
    state = normalizeConfig({ ...state, voluntaryExtra: tier, inspectCare: insp });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-care]')) {
  btn.onclick = () => {
    const c = Number(btn.dataset.care);
    state = normalizeConfig({ ...state, expectedCare: c, inspectCare: Math.min(1100, c) });
    saveState();
    render();
  };
}

function updateDiscount(next) {
  state = normalizeConfig({ ...state, monthlyDiscount: next });
  saveState();
  render();
}

el('discountDown').onclick = () => updateDiscount(state.monthlyDiscount - 1);
el('discountUp').onclick = () => updateDiscount(state.monthlyDiscount + 1);
el('discount').oninput = () => {
  const v = Number(el('discount').value);
  if (Number.isFinite(v) && v >= 0) updateDiscount(v);
};
el('discount').onblur = () => { el('discount').value = String(state.monthlyDiscount); };
el('discountRange').oninput = () => updateDiscount(Number(el('discountRange').value));

function updateCare(next) {
  const clamped = Math.max(0, Math.round(next));
  state = normalizeConfig({ ...state, expectedCare: clamped, inspectCare: Math.min(1100, clamped) });
  saveState();
  render();
}

el('careDown').onclick = () => updateCare(state.expectedCare - 50);
el('careUp').onclick = () => updateCare(state.expectedCare + 50);
el('care').oninput = () => {
  const v = Number(el('care').value);
  if (Number.isFinite(v) && v >= 0) updateCare(v);
};
el('care').onblur = () => { el('care').value = String(state.expectedCare); };
el('careRange').oninput = () => updateCare(Number(el('careRange').value));

el('inspectCare').oninput = () => {
  state = normalizeConfig({ ...state, inspectCare: Number(el('inspectCare').value) });
  saveState();
  render();
};

function scrubSvg(clientX) {
  const svg = el('breakEvenSvg');
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  if (!rect.width) return;
  const svgX = ((clientX - rect.left) / rect.width) * 640;
  const ratio = Math.max(0, Math.min(1, (svgX - 56) / (640 - 56 - 20)));
  const careVal = Math.round((ratio * CHART_MAX_CARE) / 5) * 5;
  state = normalizeConfig({ ...state, inspectCare: careVal });
  saveState();
  render();
}

el('breakEvenSvg').addEventListener('pointerdown', e => {
  scrubSvg(e.clientX);
});

el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = computeBreakEven(state);
  const text = t.summaryTemplate
    .replace('{extra}', String(state.voluntaryExtra))
    .replace('{total}', String(res.totalDeductible))
    .replace('{mo}', String(state.monthlyDiscount))
    .replace('{yr}', String(Math.round(res.annualDiscount)))
    .replace('{be}', res.breakEvenCare === null ? t.alwaysAhead : formatEuro(res.breakEvenCare))
    .replace('{care}', String(state.expectedCare))
    .replace('{net}', formatSignedEuro(res.expectedEval.netSavings));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const code = currentLang();
    const t = messages[code];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
