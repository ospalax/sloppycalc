/**
 * Loose recommendation only: 80 columns x 20 rows is a target cap,
 * not a hard layout constraint that shrinks text below comfortable readability.
 */
const RECOMMENDED_LIMITS = {
  maxCols: 80,
  maxRows: 20,
  minFontPx: 16,
  maxFontPx: 20,
  lineHeight: 1.3,
  monoAdvance: 0.6,
};

const CONSTANTS = {
  pi: Math.PI,
  e: Math.E,
  phi: (1 + Math.sqrt(5)) / 2,
  sqrt2: Math.SQRT2,
  sqrt3: Math.sqrt(3),
  ln2: Math.LN2,
};

const FUNCTIONS = new Set([
  "round", "floor", "ceil", "trunc",
  "sin", "cos", "tan", "asin", "acos", "atan",
  "sinh", "cosh", "tanh",
  "sqrt", "cbrt", "exp", "log", "ln", "abs", "sign",
  "mod", "nPr", "nCr", "fact",
  "mean_list", "median_list", "mode_list",
  "var_sample", "sd_sample", "var_pop", "sd_pop",
  "q1_list", "q3_list", "iqr_list", "q_dev", "range_list",
]);

const FORMULAS = {
  statistics: [
    {
      name: "Mean (x̄)",
      expr: "mean_list(10, 12, 15, 18, 20)",
      note: "Arithmetic mean of values",
    },
    {
      name: "Median (Q2)",
      expr: "median_list(10, 12, 15, 18, 20)",
      note: "Middle value of sorted data",
    },
    {
      name: "Mode",
      expr: "mode_list(10, 12, 12, 15, 18)",
      note: "Most frequent value(s)",
    },
    {
      name: "Sample Std Dev (s)",
      expr: "sd_sample(10, 12, 15, 18, 20)",
      note: "sqrt(sum((xi - xbar)^2) / (n - 1))",
    },
    {
      name: "Pop Std Dev (σ)",
      expr: "sd_pop(10, 12, 15, 18, 20)",
      note: "sqrt(sum((xi - mu)^2) / N)",
    },
    {
      name: "Sample Variance (s²)",
      expr: "var_sample(10, 12, 15, 18, 20)",
      note: "sum((xi - xbar)^2) / (n - 1)",
    },
    {
      name: "Pop Variance (σ²)",
      expr: "var_pop(10, 12, 15, 18, 20)",
      note: "sum((xi - mu)^2) / N",
    },
    {
      name: "Quartile Dev (QD)",
      expr: "q_dev(10, 12, 15, 18, 20, 24, 28)",
      note: "Semi-interquartile range: (Q3 - Q1) / 2",
    },
    {
      name: "Interquartile (IQR)",
      expr: "iqr_list(10, 12, 15, 18, 20, 24, 28)",
      note: "Q3 - Q1 spread of middle 50%",
    },
    {
      name: "Q1 & Q3 Helpers",
      expr: "q3_list(10, 12, 15, 18, 20, 24, 28) - q1_list(10, 12, 15, 18, 20, 24, 28)",
      note: "Upper minus lower quartile",
    },
    {
      name: "Data Range",
      expr: "range_list(10, 12, 15, 18, 20)",
      note: "Max value minus min value",
    },
    {
      name: "Z-Score",
      expr: "(x - mu) / sigma",
      note: "Standard deviations from mean",
    },
    {
      name: "Std Error (SE)",
      expr: "s / sqrt(n)",
      note: "Sample std dev over sqrt(n)",
    },
    {
      name: "Coeff of Var (CV%)",
      expr: "(s / xbar) * 100",
      note: "Relative dispersion in %",
    },
  ],
  quadratic: [
    {
      name: "Discriminant (D)",
      expr: "b^2 - 4 * a * c",
      note: "Nature of quadratic roots",
    },
    {
      name: "Quadratic Root (+)",
      expr: "(-b + sqrt(b^2 - 4 * a * c)) / (2 * a)",
      note: "Positive root of ax^2+bx+c=0",
    },
    {
      name: "Quadratic Root (-)",
      expr: "(-b - sqrt(b^2 - 4 * a * c)) / (2 * a)",
      note: "Negative root of ax^2+bx+c=0",
    },
    {
      name: "Arith Seq nth Term",
      expr: "a1 + (n - 1) * d",
      note: "nth term with step d",
    },
  ],
  linear: [
    {
      name: "Slope (m)",
      expr: "(y2 - y1) / (x2 - x1)",
      note: "Rate of change between points",
    },
    {
      name: "Line y = mx + b",
      expr: "m * x + b",
      note: "Slope-intercept value",
    },
    {
      name: "2D Distance",
      expr: "sqrt((x2 - x1)^2 + (y2 - y1)^2)",
      note: "Euclidean distance",
    },
    {
      name: "Circle Area",
      expr: "pi * r^2",
      note: "Area of circle radius r",
    },
  ],
};

const FUNCTION_CATEGORIES = [
  {
    id: "fn_round",
    title: "Rounding",
    items: [
      { label: "round(x, d)", insert: "round(" },
      { label: "floor(x)", insert: "floor(" },
      { label: "ceil(x)", insert: "ceil(" },
      { label: "trunc(x)", insert: "trunc(" },
    ],
  },
  {
    id: "fn_stats",
    title: "Textbook Statistics",
    items: [
      { label: "mean_list(...)", insert: "mean_list(" },
      { label: "median_list(...)", insert: "median_list(" },
      { label: "mode_list(...)", insert: "mode_list(" },
      { label: "sd_sample(...)", insert: "sd_sample(" },
      { label: "sd_pop(...)", insert: "sd_pop(" },
      { label: "var_sample(...)", insert: "var_sample(" },
      { label: "var_pop(...)", insert: "var_pop(" },
      { label: "q1_list(...)", insert: "q1_list(" },
      { label: "q3_list(...)", insert: "q3_list(" },
      { label: "q_dev(...)", insert: "q_dev(" },
      { label: "iqr_list(...)", insert: "iqr_list(" },
      { label: "range_list(...)", insert: "range_list(" },
      { label: ", (comma)", insert: "," },
    ],
  },
  {
    id: "fn_trig",
    title: "Trig & Inverse",
    items: [
      { label: "sin(x)", insert: "sin(" },
      { label: "cos(x)", insert: "cos(" },
      { label: "tan(x)", insert: "tan(" },
      { label: "asin(x)", insert: "asin(" },
      { label: "acos(x)", insert: "acos(" },
      { label: "atan(x)", insert: "atan(" },
    ],
  },
  {
    id: "fn_hyp",
    title: "Hyperbolic",
    items: [
      { label: "sinh(x)", insert: "sinh(" },
      { label: "cosh(x)", insert: "cosh(" },
      { label: "tanh(x)", insert: "tanh(" },
    ],
  },
  {
    id: "fn_misc",
    title: "Roots, Logs & More",
    items: [
      { label: "sqrt(x)", insert: "sqrt(" },
      { label: "cbrt(x)", insert: "cbrt(" },
      { label: "exp(x)", insert: "exp(" },
      { label: "log(x) [base 10]", insert: "log(" },
      { label: "ln(x)", insert: "ln(" },
      { label: "abs(x)", insert: "abs(" },
      { label: "sign(x)", insert: "sign(" },
      { label: "mod(a, b)", insert: "mod(" },
      { label: "nPr(n, r)", insert: "nPr(" },
      { label: "nCr(n, r)", insert: "nCr(" },
      { label: "fact(n)", insert: "fact(" },
      { label: ", (comma)", insert: "," },
    ],
  },
];

const state = {
  expression: "",
  cursorPos: 0,
  lastAnswer: 0,
  hasEvaluated: false,
  angleMode: "DEG",
  variables: {
    x: 0,
    a: 1,
    b: 0,
    c: 0,
  },
  freqData: {
    values: [12, 15, 18, 22, 22, 25, 28, 31, 34, 38],
    classSize: 10,
    startBound: 10,
    continuous: true,
  },
  groupedFreqData: {
    classes: [
      { low: 40, high: 42, f: 5 },
      { low: 43, high: 45, f: 18 },
      { low: 46, high: 48, f: 42 },
      { low: 49, high: 51, f: 27 },
      { low: 52, high: 54, f: 8 },
    ],
  },
  valuesCalcData: {
    values: [10, 12, 15, 18, 20, 22, 24, 28],
  },
  history: [],
  historyIndex: -1,
  menuOpen: false,
  menuStack: [],
  textPrompt: null,
  viewCols: 28,
  viewRows: 8,
};

const els = {
  frame: document.getElementById("screen-frame"),
  grid: document.getElementById("display-grid"),
  modeBtn: document.getElementById("btn-mode"),
  coords: document.getElementById("view-coords"),
  menuBtn: document.getElementById("btn-menu"),
};

let qwertyInputEl = null;
let qwertyWrapEl = null;

function destroyQwertyInput() {
  if (qwertyWrapEl) {
    qwertyWrapEl.remove();
    qwertyWrapEl = null;
  }
  qwertyInputEl = null;
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function fmtNum(n) {
  if (!Number.isFinite(n)) return String(n);
  if (Math.abs(n) === 0) return "0";
  return String(Number(n.toPrecision(6)));
}

function padCell(text, width, align = "left") {
  const s = String(text);
  if (s.length >= width) return s;
  const pad = " ".repeat(width - s.length);
  return align === "right" ? `${pad}${s}` : `${s}${pad}`;
}

function formatAlignedTable(headers, valueRows, alignments = []) {
  const widths = headers.map((h, idx) => {
    let maxW = String(h).length;
    for (const row of valueRows) {
      const cellStr = String(row[idx] ?? "");
      if (cellStr.length > maxW) maxW = cellStr.length;
    }
    return maxW;
  });

  const renderRow = (cells) =>
    cells
      .map((cell, idx) => padCell(cell, widths[idx], alignments[idx] || "left"))
      .join(" | ");

  const headerLine = renderRow(headers);
  const dividerLine = widths.map((w) => "-".repeat(w)).join("-+-");
  const bodyLines = valueRows.map((row) => renderRow(row));

  return {
    headerLine,
    dividerLine,
    bodyLines,
    widths,
  };
}

function parseNumberListInput(raw) {
  const parts = raw
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const nums = [];
  for (const p of parts) {
    const n = Number(p);
    if (!Number.isFinite(n)) {
      throw new Error(`Invalid number: ${p}`);
    }
    nums.push(n);
  }
  return nums;
}

/**
 * Parses grouped classes and frequencies like "40-42:5, 43-45:18".
 */
function parseGroupedClassesInput(raw) {
  const items = raw
    .split(/[;\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!items.length) {
    throw new Error("Enter at least 1 class");
  }

  const parsed = [];
  for (const item of items) {
    const match = item.match(
      /^\s*(-?\d+(?:\.\d+)?)\s*-\s*(-?\d+(?:\.\d+)?)\s*(?:[:=|\s])\s*(\d+(?:\.\d+)?)\s*$/
    );
    if (!match) {
      throw new Error(`Use lower-upper:f (bad: ${item})`);
    }
    const low = Number(match[1]);
    const high = Number(match[2]);
    const f = Number(match[3]);
    if (!Number.isFinite(low) || !Number.isFinite(high) || !Number.isFinite(f)) {
      throw new Error(`Invalid number in: ${item}`);
    }
    if (high < low) {
      throw new Error(`Upper < lower in: ${item}`);
    }
    if (f < 0) {
      throw new Error(`Frequency < 0 in: ${item}`);
    }
    parsed.push({ low, high, f });
  }
  return parsed;
}

function formatGroupedClassesText(classes) {
  return classes.map((c) => `${fmtNum(c.low)}-${fmtNum(c.high)}:${fmtNum(c.f)}`).join(", ");
}

/**
 * Computes quartile details, median details, and mode details for raw/grouped data.
 * Uses true lower class boundaries (lcb) and true class widths (width).
 */
function computeDetailedQuartilesMedianMode(vals, rows, sumF, h) {
  const sorted = [...vals].sort((a, b) => a - b);
  const nRaw = sorted.length;

  const halfIdx = Math.floor(nRaw / 2);
  const lowerHalf = sorted.slice(0, halfIdx);
  const upperHalf = nRaw % 2 === 0 ? sorted.slice(halfIdx) : sorted.slice(halfIdx + 1);
  const q1Raw = nRaw > 0 ? (lowerHalf.length ? statMedian(lowerHalf) : sorted[0]) : 0;
  const q3Raw = nRaw > 0 ? (upperHalf.length ? statMedian(upperHalf) : sorted[nRaw - 1]) : 0;
  const medRaw = nRaw > 0 ? statMedian(sorted) : 0;
  const iqrRaw = q3Raw - q1Raw;
  const qDevRaw = iqrRaw / 2;

  const findClassByPos = (posVal) => {
    if (!rows.length) return null;
    for (let i = 0; i < rows.length; i++) {
      if (rows[i].cf >= posVal || i === rows.length - 1) {
        return { index: i, row: rows[i], prevCf: i > 0 ? rows[i - 1].cf : 0 };
      }
    }
    return null;
  };

  const computeGroupedPercentile = (pNum, pDen) => {
    if (!rows.length || sumF <= 0) {
      return { value: 0, pos: 0, l: 0, cfPrev: 0, f: 1, h: h || 1 };
    }
    const pos = (pNum * sumF) / pDen;
    const match = findClassByPos(pos);
    if (!match) {
      return { value: 0, pos, l: 0, cfPrev: 0, f: 1, h: h || 1 };
    }
    const rowWidth =
      Number.isFinite(match.row.width) && match.row.width > 0
        ? match.row.width
        : Math.max(0, match.row.high - match.row.low);
    const stepH = h > 0 ? h : rowWidth > 0 ? rowWidth : 1;
    const l = Number.isFinite(match.row.lcb) ? match.row.lcb : match.row.low;
    const cfPrev = match.prevCf;
    const f = match.row.f > 0 ? match.row.f : 1;
    const value = l + ((pos - cfPrev) / f) * stepH;
    return { value, pos, l, cfPrev, f, h: stepH };
  };

  const q1Grp = computeGroupedPercentile(1, 4);
  const medGrp = computeGroupedPercentile(1, 2);
  const q3Grp = computeGroupedPercentile(3, 4);
  const iqrGrp = q3Grp.value - q1Grp.value;
  const qDevGrp = iqrGrp / 2;

  const rawCounts = new Map();
  let bestRawCount = 0;
  for (const v of vals) {
    const next = (rawCounts.get(v) || 0) + 1;
    rawCounts.set(v, next);
    if (next > bestRawCount) bestRawCount = next;
  }
  const rawModes = [];
  for (const [val, cnt] of rawCounts.entries()) {
    if (cnt === bestRawCount && bestRawCount > 0) rawModes.push(val);
  }
  const modeRaw = rawModes.length ? rawModes[0] : 0;

  let modalIdx = 0;
  for (let i = 1; i < rows.length; i++) {
    if (rows[i].f > rows[modalIdx].f) {
      modalIdx = i;
    }
  }
  const modalRow = rows[modalIdx] || { low: 0, high: 0, lcb: 0, width: 0, f: 0 };
  const lMode = Number.isFinite(modalRow.lcb) ? modalRow.lcb : modalRow.low || 0;
  const f1 = modalRow.f || 0;
  const f0 = modalIdx > 0 ? rows[modalIdx - 1].f : 0;
  const f2 = modalIdx < rows.length - 1 ? rows[modalIdx + 1].f : 0;
  const modalWidth =
    Number.isFinite(modalRow.width) && modalRow.width > 0
      ? modalRow.width
      : Math.max(0, (modalRow.high || 0) - (modalRow.low || 0));
  const hMode = h > 0 ? h : modalWidth > 0 ? modalWidth : 1;
  const denomMode = 2 * f1 - f0 - f2;
  const modeGrp = denomMode !== 0 ? lMode + ((f1 - f0) / denomMode) * hMode : lMode;

  return {
    sorted,
    nRaw,
    lowerHalf,
    upperHalf,
    q1Raw,
    q3Raw,
    medRaw,
    iqrRaw,
    qDevRaw,
    rawModes,
    bestRawCount,
    modeRaw,
    q1Grp,
    medGrp,
    q3Grp,
    iqrGrp,
    qDevGrp,
    lMode,
    f0,
    f1,
    f2,
    hMode,
    denomMode,
    modeGrp,
  };
}

function finalizeStatsFromRows(rawRows, { totalN, h, start, sumF, sumFX, representativeVals }) {
  const mean = sumF > 0 ? sumFX / sumF : 0;
  let sumFDX = 0;
  let sumFD2 = 0;

  const rows = rawRows.map((r) => {
    const dx = Math.abs(r.mid - mean);
    const fdx = r.f * dx;
    const d2 = Math.pow(r.mid - mean, 2);
    const fd2 = r.f * d2;

    sumFDX += fdx;
    sumFD2 += fd2;

    return {
      ...r,
      dx,
      fdx,
      d2,
      fd2,
    };
  });

  const lowerBounds = rows.map((r) => (Number.isFinite(r.lcb) ? r.lcb : r.low));
  const upperBounds = rows.map((r) => (Number.isFinite(r.ucb) ? r.ucb : r.high));
  const minBound = lowerBounds.length > 0 ? Math.min(...lowerBounds) : 0;
  const maxBound = upperBounds.length > 0 ? Math.max(...upperBounds) : 0;
  const rangeVal = rows.length > 0 ? Number((maxBound - minBound).toPrecision(10)) : 0;

  const mdMean = sumF > 0 ? sumFDX / sumF : 0;
  const varSample = sumF > 1 ? sumFD2 / (sumF - 1) : 0;
  const sdSample = Math.sqrt(varSample);
  const varPop = sumF > 0 ? sumFD2 / sumF : 0;
  const sdPop = Math.sqrt(varPop);

  const details = computeDetailedQuartilesMedianMode(representativeVals, rows, sumF, h);

  return {
    totalN,
    h,
    start,
    minBound,
    maxBound,
    sumF,
    sumFX,
    sumFDX,
    sumFD2,
    mean,
    rangeVal,
    mdMean,
    varSample,
    sdSample,
    varPop,
    sdPop,
    q1: details.q1Raw,
    q3: details.q3Raw,
    iqr: details.iqrRaw,
    qDev: details.qDevRaw,
    details,
    rows,
  };
}

/**
 * Computes central tendency and dispersion purely from ungrouped observations x_i.
 * No frequencies or cumulative frequencies are used; rows are sorted observations x_i
 * provided as a visual check for hand calculations.
 */
function computeUngroupedValuesCalc(vals) {
  const n = vals.length;
  const sorted = [...vals].sort((a, b) => a - b);

  const sumX = sorted.reduce((acc, v) => acc + v, 0);
  const mean = n > 0 ? sumX / n : 0;

  const halfIdx = Math.floor(n / 2);
  const lowerHalf = sorted.slice(0, halfIdx);
  const upperHalf = n % 2 === 0 ? sorted.slice(halfIdx) : sorted.slice(halfIdx + 1);

  const p25 = n > 0 ? (lowerHalf.length ? statMedian(lowerHalf) : sorted[0]) : 0;
  const p50 = n > 0 ? statMedian(sorted) : 0;
  const p75 = n > 0 ? (upperHalf.length ? statMedian(upperHalf) : sorted[n - 1]) : 0;

  const counts = new Map();
  let maxFreq = 0;
  for (const v of sorted) {
    const next = (counts.get(v) || 0) + 1;
    counts.set(v, next);
    if (next > maxFreq) maxFreq = next;
  }
  const modeCandidates = [];
  for (const [val, cnt] of counts.entries()) {
    if (cnt === maxFreq && maxFreq > 0) modeCandidates.push(val);
  }
  const hasUniqueMode = maxFreq > 1 && modeCandidates.length === 1;
  const modeVal = maxFreq > 1 ? modeCandidates[0] : sorted[0] ?? 0;

  let sumAbsMean = 0;
  let sumAbsMed = 0;
  let sumSqMean = 0;

  const rows = sorted.map((x, idx) => {
    const diffMean = x - mean;
    const absMean = Math.abs(diffMean);
    const absMed = Math.abs(x - p50);
    const sqMean = Math.pow(diffMean, 2);

    sumAbsMean += absMean;
    sumAbsMed += absMed;
    sumSqMean += sqMean;

    return {
      index: idx + 1,
      x,
      diffMean,
      absMean,
      absMed,
      sqMean,
    };
  });

  const minX = n > 0 ? sorted[0] : 0;
  const maxX = n > 0 ? sorted[n - 1] : 0;
  const rangeVal = n > 0 ? Number((maxX - minX).toPrecision(10)) : 0;

  const mdMean = n > 0 ? sumAbsMean / n : 0;
  const mdMedian = n > 0 ? sumAbsMed / n : 0;

  const varSample = n > 1 ? sumSqMean / (n - 1) : 0;
  const sdSample = Math.sqrt(varSample);

  const varPop = n > 0 ? sumSqMean / n : 0;
  const sdPop = Math.sqrt(varPop);

  const iqr = p75 - p25;
  const qDev = iqr / 2;

  const cvSample = mean !== 0 ? (sdSample / Math.abs(mean)) * 100 : 0;
  const cvPop = mean !== 0 ? (sdPop / Math.abs(mean)) * 100 : 0;
  const stdError = n > 0 ? sdSample / Math.sqrt(n) : 0;

  return {
    n,
    sorted,
    lowerHalf,
    upperHalf,
    sumX,
    mean,
    p25,
    p50,
    p75,
    maxFreq,
    modeCandidates,
    hasUniqueMode,
    modeVal,
    minX,
    maxX,
    rangeVal,
    sumAbsMean,
    sumAbsMed,
    sumSqMean,
    mdMean,
    mdMedian,
    varSample,
    sdSample,
    varPop,
    sdPop,
    iqr,
    qDev,
    cvSample,
    cvPop,
    stdError,
    rows,
  };
}

/**
 * Builds complete grouped & raw statistics plus frequency table rows.
 * When classSize === 0, sorts distinct values ascending and aggregates duplicate frequencies.
 */
function computeFrequencyTable() {
  const vals = state.freqData.values;
  const h =
    Number.isFinite(state.freqData.classSize) && state.freqData.classSize >= 0
      ? state.freqData.classSize
      : 10;
  const continuous = Boolean(state.freqData.continuous);
  const minVal = vals.length > 0 ? Math.min(...vals) : state.freqData.startBound;
  const maxVal = vals.length > 0 ? Math.max(...vals) : state.freqData.startBound + h;
  const start = Number.isFinite(state.freqData.startBound)
    ? state.freqData.startBound
    : minVal;

  const totalN = vals.length;
  const rawRows = [];
  let sumF = 0;
  let sumFX = 0;
  let cf = 0;
  let crf = 0;

  if (h === 0) {
    const sortedVals = [...vals].sort((a, b) => a - b);
    const groupedMap = new Map();
    for (const rawV of sortedVals) {
      const v = Number(rawV.toPrecision(10));
      groupedMap.set(v, (groupedMap.get(v) || 0) + 1);
    }

    for (const [v, f] of groupedMap.entries()) {
      cf += f;
      sumF += f;
      const rf = totalN > 0 ? f / totalN : 0;
      crf = totalN > 0 ? Math.min(1, crf + rf) : 0;
      const fx = f * v;
      sumFX += fx;

      rawRows.push({
        low: v,
        high: v,
        lcb: v,
        ucb: v,
        width: 0,
        label: `${fmtNum(v)}`,
        cb: `${fmtNum(v)}`,
        mid: v,
        f,
        cf,
        rf,
        crf,
        fx,
      });
    }
  } else {
    const upperLimit = Math.max(maxVal, start + h);
    const classCount = Math.max(1, Math.ceil((upperLimit - start) / h));

    for (let i = 0; i < classCount; i++) {
      const low = Number((start + i * h).toPrecision(10));
      const high = Number((low + h).toPrecision(10));
      const mid = Number(((low + high) / 2).toPrecision(10));
      const isLast = i === classCount - 1;

      const f = continuous
        ? vals.filter((v) =>
            isLast ? v >= low && v <= high : v >= low && v < high
          ).length
        : vals.filter((v) => v >= low && v <= high).length;

      cf += f;
      sumF += f;
      const rf = totalN > 0 ? f / totalN : 0;
      crf = totalN > 0 ? Math.min(1, crf + rf) : 0;
      const fx = f * mid;
      sumFX += fx;

      const label = continuous
        ? `[${fmtNum(low)},${fmtNum(high)}${isLast ? "]" : ")"}`
        : `${fmtNum(low)}-${fmtNum(high)}`;

      rawRows.push({
        low,
        high,
        lcb: low,
        ucb: high,
        width: h,
        label,
        cb: `${fmtNum(low)}-${fmtNum(high)}`,
        mid,
        f,
        cf,
        rf,
        crf,
        fx,
      });
    }
  }

  return finalizeStatsFromRows(rawRows, {
    totalN,
    h,
    start,
    sumF,
    sumFX,
    representativeVals: vals,
  });
}

/**
 * Computes table & statistics directly from user-defined classes (lower-upper) and frequencies.
 */
function computeGroupedFrequencyTable() {
  const classes = [...state.groupedFreqData.classes].sort((a, b) => a.low - b.low);
  const totalN = classes.reduce((acc, c) => acc + c.f, 0);
  const rawRows = [];
  const repVals = [];
  let sumF = 0;
  let sumFX = 0;
  let cf = 0;
  let crf = 0;

  let defaultHalfGap = 0;
  if (classes.length >= 2) {
    const gap = classes[1].low - classes[0].high;
    defaultHalfGap = gap > 0 ? gap / 2 : 0;
  } else if (classes.length === 1) {
    const isInt = Number.isInteger(classes[0].low) && Number.isInteger(classes[0].high);
    defaultHalfGap = isInt ? 0.5 : 0;
  }

  for (let i = 0; i < classes.length; i++) {
    const c = classes[i];
    const leftGap =
      i > 0
        ? Math.max(0, (c.low - classes[i - 1].high) / 2)
        : defaultHalfGap;
    const rightGap =
      i < classes.length - 1
        ? Math.max(0, (classes[i + 1].low - c.high) / 2)
        : defaultHalfGap;

    const lcb = Number((c.low - leftGap).toPrecision(10));
    const ucb = Number((c.high + rightGap).toPrecision(10));
    const trueWidth = Number((ucb - lcb).toPrecision(10));
    const mid = Number(((c.low + c.high) / 2).toPrecision(10));

    cf += c.f;
    sumF += c.f;
    const rf = totalN > 0 ? c.f / totalN : 0;
    crf = totalN > 0 ? Math.min(1, crf + rf) : 0;
    const fx = c.f * mid;
    sumFX += fx;

    for (let k = 0; k < c.f; k++) {
      repVals.push(mid);
    }

    rawRows.push({
      low: c.low,
      high: c.high,
      lcb,
      ucb,
      width: trueWidth,
      label: `${fmtNum(c.low)}-${fmtNum(c.high)}`,
      cb: `${fmtNum(lcb)}-${fmtNum(ucb)}`,
      mid,
      f: c.f,
      cf,
      rf,
      crf,
      fx,
    });
  }

  const primaryWidth =
    classes.length >= 2
      ? Number((classes[1].low - classes[0].low).toPrecision(10))
      : rawRows.length > 0
        ? rawRows[0].width
        : 0;

  return finalizeStatsFromRows(rawRows, {
    totalN,
    h: primaryWidth,
    start: rawRows.length > 0 ? rawRows[0].lcb : 0,
    sumF,
    sumFX,
    representativeVals: repVals,
  });
}

function applyVariableRename(oldName, rawNewName) {
  const newName = rawNewName.trim();
  if (!newName || newName === oldName) {
    state.textPrompt = null;
    renderScreen();
    return;
  }
  if (!Object.prototype.hasOwnProperty.call(state.variables, oldName)) {
    state.textPrompt = null;
    renderScreen();
    return;
  }

  const val = state.variables[oldName];
  delete state.variables[oldName];
  state.variables[newName] = val;

  const pattern = new RegExp(
    `(?<![a-zA-Z0-9_])${escapeRegExp(oldName)}(?![a-zA-Z0-9_])`,
    "g"
  );
  state.expression = state.expression.replace(pattern, newName);
  state.cursorPos = state.expression.length;
  state.textPrompt = null;
  closeMenu();
}

function applyTextPromptResult(mode, targetVar, rawValue) {
  if (mode === "rename-var") {
    applyVariableRename(targetVar, rawValue);
    return;
  }

  if (mode === "freq-values") {
    const parsed = parseNumberListInput(rawValue);
    state.freqData.values = parsed;
    state.textPrompt = null;
    refreshFrequencyMenuTop();
    return;
  }

  if (mode === "freq-class-size") {
    const size = Number(rawValue.trim());
    if (!Number.isFinite(size) || size < 0) {
      throw new Error("Class size must be >= 0");
    }
    state.freqData.classSize = size;
    state.textPrompt = null;
    refreshFrequencyMenuTop();
    return;
  }

  if (mode === "freq-start-bound") {
    const bound = Number(rawValue.trim());
    if (!Number.isFinite(bound)) {
      throw new Error("Invalid start bound");
    }
    state.freqData.startBound = bound;
    state.textPrompt = null;
    refreshFrequencyMenuTop();
    return;
  }

  if (mode === "grouped-freq-classes") {
    const parsedClasses = parseGroupedClassesInput(rawValue);
    state.groupedFreqData.classes = parsedClasses;
    state.textPrompt = null;
    refreshGroupedFrequencyMenuTop();
    return;
  }

  if (mode === "calc-from-values") {
    const parsed = parseNumberListInput(rawValue);
    state.valuesCalcData.values = parsed;
    state.textPrompt = null;
    refreshValuesCalcMenuTop();
  }
}

/**
 * Mounts an inline text input inside the display frame so both PC browsers and
 * Android QWERTY keyboards work directly inside the user gesture without stray boxes.
 */
function invokeQwertyPrompt({ mode, label, initialValue, targetVar = null }) {
  destroyQwertyInput();
  state.textPrompt = { mode, label, targetVar, error: null };

  const wrap = document.createElement("div");
  wrap.style.marginTop = "6px";
  wrap.style.display = "flex";
  wrap.style.alignItems = "center";
  wrap.style.gap = "6px";

  const input = document.createElement("input");
  input.type = "text";
  input.value = String(initialValue);
  input.setAttribute("inputmode", "text");
  input.setAttribute("enterkeyhint", "done");
  input.setAttribute("autocapitalize", "off");
  input.setAttribute("autocomplete", "off");
  input.setAttribute("autocorrect", "off");
  input.setAttribute("spellcheck", "false");
  input.setAttribute("aria-label", label);

  input.style.flex = "1";
  input.style.minWidth = "140px";
  input.style.padding = "4px 8px";
  input.style.borderRadius = "6px";
  input.style.border = "1px solid #48c77a";
  input.style.background = "#12211a";
  input.style.color = "#7ef9a9";
  input.style.fontFamily = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
  input.style.fontSize = "15px";
  input.style.userSelect = "text";
  input.style.webkitUserSelect = "text";
  input.style.touchAction = "auto";

  const doneBtn = document.createElement("button");
  doneBtn.type = "button";
  doneBtn.textContent = "SAVE";
  doneBtn.style.padding = "4px 10px";
  doneBtn.style.borderRadius = "6px";
  doneBtn.style.border = "none";
  doneBtn.style.background = "#1e7e52";
  doneBtn.style.color = "#ffffff";
  doneBtn.style.fontWeight = "700";
  doneBtn.style.fontSize = "12px";
  doneBtn.style.cursor = "pointer";

  let finalized = false;
  const finish = () => {
    if (finalized) return;
    finalized = true;
    const nextVal = input.value;
    destroyQwertyInput();
    try {
      applyTextPromptResult(mode, targetVar, nextVal);
    } catch (err) {
      state.textPrompt = { mode, label, targetVar, error: err.message };
      renderScreen();
    }
  };

  doneBtn.addEventListener("click", (e) => {
    e.preventDefault();
    finish();
  });

  input.addEventListener("input", () => {
    if (state.textPrompt) {
      state.textPrompt.error = null;
      renderScreen();
    }
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      finish();
    } else if (e.key === "Escape") {
      e.preventDefault();
      finalized = true;
      state.textPrompt = null;
      destroyQwertyInput();
      renderScreen();
    }
  });

  wrap.appendChild(input);
  wrap.appendChild(doneBtn);
  qwertyWrapEl = wrap;
  qwertyInputEl = input;
  els.frame.appendChild(wrap);
  input.focus({ preventScroll: true });
  renderScreen();
}

function extractFormulaVariables(expr) {
  const matches = expr.match(/[a-zA-Z_][a-zA-Z0-9_]*/g) || [];
  const found = [];
  for (const sym of matches) {
    if (
      sym === "ANS" ||
      Object.prototype.hasOwnProperty.call(CONSTANTS, sym) ||
      FUNCTIONS.has(sym)
    ) {
      continue;
    }
    if (!found.includes(sym)) {
      found.push(sym);
    }
  }
  return found;
}

function registerFormulaVariables(expr) {
  const vars = extractFormulaVariables(expr);
  for (const name of vars) {
    if (!Object.prototype.hasOwnProperty.call(state.variables, name)) {
      state.variables[name] = 0;
    }
  }
  return vars;
}

function fitDisplayGrid() {
  const { maxCols, maxRows, minFontPx, maxFontPx, lineHeight, monoAdvance } =
    RECOMMENDED_LIMITS;
  const innerWidth = Math.max(180, els.frame.clientWidth - 20);
  const frameHeight = Math.max(170, Math.min(235, Math.round(window.innerHeight * 0.27)));

  const idealFont = Math.round(innerWidth / 26);
  const fontSize = Math.max(minFontPx, Math.min(maxFontPx, idealFont));

  els.grid.style.fontSize = `${fontSize}px`;
  els.grid.style.lineHeight = String(lineHeight);
  els.frame.style.height = `${frameHeight}px`;

  const charWidth = fontSize * monoAdvance;
  const rowHeight = fontSize * lineHeight;

  state.viewCols = Math.min(
    maxCols,
    Math.max(16, Math.floor((innerWidth - 4) / charWidth))
  );
  state.viewRows = Math.min(
    maxRows,
    Math.max(5, Math.floor((frameHeight - 16) / rowHeight))
  );
}

function getEditorLine() {
  const pos = Math.max(0, Math.min(state.cursorPos, state.expression.length));
  const withCursor = `${state.expression.slice(0, pos)}|${state.expression.slice(pos)}`;
  return `> ${withCursor}`;
}

function scrollHorizontalToLine(lineText, cursorCharIndex) {
  const computed = getComputedStyle(els.grid);
  const fontSize = parseFloat(computed.fontSize) || 17;
  const charWidth = fontSize * RECOMMENDED_LIMITS.monoAdvance;
  const visibleWidth = Math.max(40, els.frame.clientWidth - 20);
  const visibleCols = Math.max(4, Math.floor(visibleWidth / charWidth));

  const totalCols = lineText.length + 2;
  if (totalCols <= visibleCols) {
    els.frame.scrollLeft = 0;
    return;
  }

  const safeCursorCol = Math.max(1, Math.min(totalCols, cursorCharIndex + 1));
  const targetLeftCol = Math.max(0, safeCursorCol - visibleCols + 2);
  els.frame.scrollLeft = targetLeftCol * charWidth;
}

function syncScrollToBottomAndCursor() {
  requestAnimationFrame(() => {
    const computed = getComputedStyle(els.grid);
    const fontSize = parseFloat(computed.fontSize) || 17;
    const rowHeight = fontSize * RECOMMENDED_LIMITS.lineHeight;

    if (state.textPrompt && qwertyInputEl) {
      els.frame.scrollTop = els.frame.scrollHeight;
      const selPos =
        typeof qwertyInputEl.selectionEnd === "number"
          ? qwertyInputEl.selectionEnd
          : qwertyInputEl.value.length;
      const val = qwertyInputEl.value || "";
      const promptLine = `Input: ${val}|`;
      scrollHorizontalToLine(promptLine, 7 + selPos);
      return;
    }

    if (state.menuOpen) {
      const level = currentMenuLevel();
      els.frame.scrollLeft = 0;
      if (!level) {
        els.frame.scrollTop = 0;
        return;
      }

      const selectedRow = level.cursor + 1;
      const itemTop = selectedRow * rowHeight;
      const itemBottom = itemTop + rowHeight;
      const visibleHeight = els.frame.clientHeight - 16;

      if (itemBottom > els.frame.scrollTop + visibleHeight) {
        els.frame.scrollTop = itemBottom - visibleHeight;
      } else if (itemTop < els.frame.scrollTop + rowHeight) {
        els.frame.scrollTop = Math.max(0, itemTop - rowHeight);
      }
      return;
    }

    els.frame.scrollTop = els.frame.scrollHeight;
    const pos = Math.max(0, Math.min(state.cursorPos, state.expression.length));
    const editorLine = getEditorLine();
    scrollHorizontalToLine(editorLine, pos + 2);
  });
}

function currentMenuLevel() {
  return state.menuStack[state.menuStack.length - 1] || null;
}

function pushMenuLevel(title, entries) {
  state.menuStack.push({ title, cursor: 0, entries });
  renderScreen();
}

function popMenuLevel() {
  destroyQwertyInput();
  state.textPrompt = null;
  if (state.menuStack.length > 1) {
    state.menuStack.pop();
    renderScreen();
  } else {
    closeMenu();
  }
}

function openMenu() {
  destroyQwertyInput();
  state.textPrompt = null;
  state.menuOpen = true;
  state.menuStack = [
    {
      title: "MAIN MENU",
      cursor: 0,
      entries: [
        { label: "Functions (Stats/Round/Trig)", kind: "branch", open: openFunctionsMenu },
        { label: "Constants (pi, e, phi...)", kind: "branch", open: openConstantsMenu },
        { label: "Formulas (Stats/Quad/Line)", kind: "branch", open: openFormulasMenu },
        { label: "Frequency Table & Stats", kind: "branch", open: openFrequencyMenu },
        { label: "Grouped Frequency Table", kind: "branch", open: openGroupedFrequencyMenu },
        { label: "Calculation from Values", kind: "branch", open: openValuesCalcMenu },
        { label: "Variables (Set / Rename)", kind: "branch", open: openVariablesMenu },
        {
          label: `Angle Mode: ${state.angleMode}`,
          kind: "action",
          run: () => {
            toggleAngleMode();
            closeMenu();
          },
        },
        { label: "Help & Navigation Info", kind: "info", open: openHelpInfo },
      ],
    },
  ];
  renderScreen();
}

function buildValuesCalcEntries() {
  const t = computeUngroupedValuesCalc(state.valuesCalcData.values);

  const headers = ["i", "x", "x-mean", "|x-mean|", "(x-mean)^2"];
  const alignments = ["right", "right", "right", "right", "right"];

  const valueRows = t.rows.map((r) => [
    String(r.index),
    fmtNum(r.x),
    fmtNum(r.diffMean),
    fmtNum(r.absMean),
    fmtNum(r.sqMean),
  ]);

  const formatted = formatAlignedTable(headers, valueRows, alignments);

  const modeSummary =
    t.maxFreq > 1
      ? t.hasUniqueMode
        ? `Mode = ${fmtNum(t.modeVal)} (occurs ${t.maxFreq} times)`
        : `Mode = ${t.modeCandidates.map(fmtNum).join(", ")} (tied at ${t.maxFreq}x; first=${fmtNum(t.modeVal)})`
      : `Mode = none (each value occurs once; first=${fmtNum(t.modeVal)})`;

  const entries = [
    {
      label: `Edit Values (n=${t.n}): ${state.valuesCalcData.values.join(", ")}`,
      kind: "action",
      run: () => {
        invokeQwertyPrompt({
          mode: "calc-from-values",
          label: "Enter ungrouped values (comma/space separated)",
          initialValue: state.valuesCalcData.values.join(", "),
        });
      },
    },
    {
      label: `Sorted x (n=${t.n}): [${t.sorted.map(fmtNum).join(", ")}]`,
      kind: "note",
    },
    { label: formatted.headerLine, kind: "note" },
    { label: formatted.dividerLine, kind: "note" },
  ];

  for (const line of formatted.bodyLines) {
    entries.push({ label: line, kind: "note" });
  }

  entries.push({ label: formatted.dividerLine, kind: "note" });

  entries.push({
    label: `Totals: ∑x=${fmtNum(t.sumX)} | ∑|x-mean|=${fmtNum(t.sumAbsMean)} | ∑|x-Med|=${fmtNum(t.sumAbsMed)} | ∑(x-mean)^2=${fmtNum(t.sumSqMean)}`,
    kind: "note",
  });

  entries.push({
    label: `[CENTRAL TENDENCY] Mean (x̄) = ∑x / n = ${fmtNum(t.sumX)} / ${Math.max(1, t.n)} = ${fmtNum(t.mean)}`,
    kind: "note",
  });

  entries.push({
    label: `[CENTRAL TENDENCY] Median (P50 / Q2) = middle of sorted n=${t.n} -> ${fmtNum(t.p50)}`,
    kind: "note",
  });

  entries.push({
    label: `[CENTRAL TENDENCY] ${modeSummary}`,
    kind: "note",
  });

  entries.push({
    label: `[QUARTILES] P25 (Q1): lower=[${t.lowerHalf.map(fmtNum).join(", ")}] -> ${fmtNum(t.p25)} | P50 (Q2)=${fmtNum(t.p50)} | P75 (Q3): upper=[${t.upperHalf.map(fmtNum).join(", ")}] -> ${fmtNum(t.p75)}`,
    kind: "note",
  });

  entries.push({
    label: `[DISPERSION] Range = max(x) - min(x) = ${fmtNum(t.maxX)} - ${fmtNum(t.minX)} = ${fmtNum(t.rangeVal)}`,
    kind: "note",
  });

  entries.push({
    label: `[DISPERSION] Mean Dev (Mean) = ∑|x - x̄| / n = ${fmtNum(t.sumAbsMean)} / ${Math.max(1, t.n)} = ${fmtNum(t.mdMean)}`,
    kind: "note",
  });

  entries.push({
    label: `[DISPERSION] Mean Dev (Median) = ∑|x - Med| / n = ${fmtNum(t.sumAbsMed)} / ${Math.max(1, t.n)} = ${fmtNum(t.mdMedian)}`,
    kind: "note",
  });

  entries.push({
    label: `[DISPERSION] Interquartile Range (IQR) = Q3 - Q1 = ${fmtNum(t.p75)} - ${fmtNum(t.p25)} = ${fmtNum(t.iqr)}`,
    kind: "note",
  });

  entries.push({
    label: `[DISPERSION] Quartile Dev (QD) = (Q3 - Q1) / 2 = (${fmtNum(t.p75)} - ${fmtNum(t.p25)}) / 2 = ${fmtNum(t.qDev)}`,
    kind: "note",
  });

  entries.push({
    label: `[DISPERSION] Sample Var (s²) = ∑(x - x̄)² / (n - 1) = ${fmtNum(t.sumSqMean)} / ${Math.max(1, t.n - 1)} = ${fmtNum(t.varSample)}`,
    kind: "note",
  });

  entries.push({
    label: `[DISPERSION] Sample SD (s) = sqrt(∑(x - x̄)² / (n - 1)) = sqrt(${fmtNum(t.sumSqMean)} / ${Math.max(1, t.n - 1)}) = ${fmtNum(t.sdSample)}`,
    kind: "note",
  });

  entries.push({
    label: `[DISPERSION] Pop Var (σ²) = ∑(x - x̄)² / n = ${fmtNum(t.sumSqMean)} / ${Math.max(1, t.n)} = ${fmtNum(t.varPop)}`,
    kind: "note",
  });

  entries.push({
    label: `[DISPERSION] Pop SD (σ) = sqrt(∑(x - x̄)² / n) = sqrt(${fmtNum(t.sumSqMean)} / ${Math.max(1, t.n)}) = ${fmtNum(t.sdPop)}`,
    kind: "note",
  });

  entries.push({
    label: `[DISPERSION] Coeff of Var (CV%) = (s / x̄) * 100 = (${fmtNum(t.sdSample)} / ${fmtNum(t.mean)}) * 100 = ${fmtNum(t.cvSample)}% (Pop CV=${fmtNum(t.cvPop)}%)`,
    kind: "note",
  });

  entries.push({
    label: `[DISPERSION] Std Error (SE) = s / sqrt(n) = ${fmtNum(t.sdSample)} / sqrt(${Math.max(1, t.n)}) = ${fmtNum(t.stdError)}`,
    kind: "note",
  });

  return entries;
}

function openValuesCalcMenu() {
  pushMenuLevel("CALC FROM VALUES", buildValuesCalcEntries());
}

function refreshValuesCalcMenuTop() {
  const top = currentMenuLevel();
  if (top && top.title === "CALC FROM VALUES") {
    top.entries = buildValuesCalcEntries();
    top.cursor = Math.min(top.cursor, Math.max(0, top.entries.length - 1));
  }
  renderScreen();
}

function formatTableAndStatsEntries(t, editEntries) {
  const d = t.details;
  const showCbColumn = t.rows.some((r) => r.cb && r.cb !== r.label);

  const headers = showCbColumn
    ? [
        "Cls",
        "CB",
        "x",
        "f",
        "CF",
        "RF",
        "CRF",
        "f*x",
        "|x-mean|",
        "f*|x-mean|",
        "(x-mean)^2",
        "f*(x-mean)^2",
      ]
    : [
        "Cls",
        "x",
        "f",
        "CF",
        "RF",
        "CRF",
        "f*x",
        "|x-mean|",
        "f*|x-mean|",
        "(x-mean)^2",
        "f*(x-mean)^2",
      ];

  const alignments = showCbColumn
    ? [
        "left",
        "left",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
      ]
    : [
        "left",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
      ];

  const valueRows = t.rows.map((r) =>
    showCbColumn
      ? [
          r.label,
          r.cb,
          fmtNum(r.mid),
          fmtNum(r.f),
          fmtNum(r.cf),
          fmtNum(r.rf),
          fmtNum(r.crf),
          fmtNum(r.fx),
          fmtNum(r.dx),
          fmtNum(r.fdx),
          fmtNum(r.d2),
          fmtNum(r.fd2),
        ]
      : [
          r.label,
          fmtNum(r.mid),
          fmtNum(r.f),
          fmtNum(r.cf),
          fmtNum(r.rf),
          fmtNum(r.crf),
          fmtNum(r.fx),
          fmtNum(r.dx),
          fmtNum(r.fdx),
          fmtNum(r.d2),
          fmtNum(r.fd2),
        ]
  );

  const formatted = formatAlignedTable(headers, valueRows, alignments);
  const entries = [
    ...editEntries,
    { label: formatted.headerLine, kind: "note" },
    { label: formatted.dividerLine, kind: "note" },
  ];

  for (const line of formatted.bodyLines) {
    entries.push({ label: line, kind: "note" });
  }

  entries.push({ label: formatted.dividerLine, kind: "note" });

  entries.push({
    label: `SUMS: ∑f=${fmtNum(t.sumF)} | ∑(f*x)=${fmtNum(t.sumFX)} | ∑(f*|x-mean|)=${fmtNum(t.sumFDX)} | ∑(f*(x-mean)^2)=${fmtNum(t.sumFD2)}`,
    kind: "note",
  });

  entries.push({
    label: `Range = max - min = ${fmtNum(t.maxBound)} - ${fmtNum(t.minBound)} = ${fmtNum(t.rangeVal)}`,
    kind: "note",
  });

  entries.push({
    label: `Mean = ∑(f*x) / ∑f = ${fmtNum(t.sumFX)} / ${fmtNum(t.sumF)} = ${fmtNum(t.mean)}`,
    kind: "note",
  });

  entries.push({
    label: `Mean Dev = ∑(f*|x-mean|) / ∑f = ${fmtNum(t.sumFDX)} / ${fmtNum(t.sumF)} = ${fmtNum(t.mdMean)}`,
    kind: "note",
  });

  entries.push({
    label: `Sample Var = ∑(f*(x-mean)^2) / (N - 1) = ${fmtNum(t.sumFD2)} / ${Math.max(1, t.sumF - 1)} = ${fmtNum(t.varSample)}`,
    kind: "note",
  });

  entries.push({
    label: `Sample SD = sqrt(∑(f*(x-mean)^2) / (N - 1)) = sqrt(${fmtNum(t.sumFD2)} / ${Math.max(1, t.sumF - 1)}) = ${fmtNum(t.sdSample)}`,
    kind: "note",
  });

  entries.push({
    label: `Pop Var = ∑(f*(x-mean)^2) / N = ${fmtNum(t.sumFD2)} / ${Math.max(1, t.sumF)} = ${fmtNum(t.varPop)}`,
    kind: "note",
  });

  entries.push({
    label: `Pop SD = sqrt(∑(f*(x-mean)^2) / N) = sqrt(${fmtNum(t.sumFD2)} / ${Math.max(1, t.sumF)}) = ${fmtNum(t.sdPop)}`,
    kind: "note",
  });

  entries.push({
    label: `Sorted Data (n=${d.nRaw}): [${d.sorted.map(fmtNum).join(", ")}]`,
    kind: "note",
  });

  entries.push({
    label: `Raw Q1: lower half=[${d.lowerHalf.map(fmtNum).join(", ")}] -> Q1=${fmtNum(d.q1Raw)} | Grp Q1: pos=N/4=${fmtNum(d.q1Grp.pos)}, L=${fmtNum(d.q1Grp.l)}, CF_prev=${fmtNum(d.q1Grp.cfPrev)}, f=${fmtNum(d.q1Grp.f)}, h=${fmtNum(d.q1Grp.h)} -> Q1=${fmtNum(d.q1Grp.value)}`,
    kind: "note",
  });

  entries.push({
    label: `Raw Q3: upper half=[${d.upperHalf.map(fmtNum).join(", ")}] -> Q3=${fmtNum(d.q3Raw)} | Grp Q3: pos=3N/4=${fmtNum(d.q3Grp.pos)}, L=${fmtNum(d.q3Grp.l)}, CF_prev=${fmtNum(d.q3Grp.cfPrev)}, f=${fmtNum(d.q3Grp.f)}, h=${fmtNum(d.q3Grp.h)} -> Q3=${fmtNum(d.q3Grp.value)}`,
    kind: "note",
  });

  entries.push({
    label: `Raw IQR = Q3 - Q1 = ${fmtNum(d.q3Raw)} - ${fmtNum(d.q1Raw)} = ${fmtNum(d.iqrRaw)} | QD = (Q3 - Q1) / 2 = (${fmtNum(d.q3Raw)} - ${fmtNum(d.q1Raw)}) / 2 = ${fmtNum(d.qDevRaw)}`,
    kind: "note",
  });

  entries.push({
    label: `Grp QD = (Q3 - Q1) / 2 = (${fmtNum(d.q3Grp.value)} - ${fmtNum(d.q1Grp.value)}) / 2 = ${fmtNum(d.qDevGrp)} [Grp IQR=${fmtNum(d.iqrGrp)}]`,
    kind: "note",
  });

  entries.push({
    label: `Median (Raw): n=${d.nRaw} -> Med=${fmtNum(d.medRaw)} | Median (Grp): L + ((N/2 - CF_prev)/f)*h = ${fmtNum(d.medGrp.l)} + ((${fmtNum(d.medGrp.pos)} - ${fmtNum(d.medGrp.cfPrev)})/${fmtNum(d.medGrp.f)})*${fmtNum(d.medGrp.h)} = ${fmtNum(d.medGrp.value)}`,
    kind: "note",
  });

  entries.push({
    label: `Mode (Raw): freq=${d.bestRawCount}, vals=[${d.rawModes.map(fmtNum).join(", ")}] -> Mode=${fmtNum(d.modeRaw)} | Mode (Grp): L + ((f1-f0)/(2*f1-f0-f2))*h = ${fmtNum(d.lMode)} + ((${fmtNum(d.f1)}-${fmtNum(d.f0)})/(2*${fmtNum(d.f1)}-${fmtNum(d.f0)}-${fmtNum(d.f2)}))*${fmtNum(d.hMode)} = ${fmtNum(d.modeGrp)}`,
    kind: "note",
  });

  return entries;
}

function buildFrequencyEntries() {
  const t = computeFrequencyTable();
  const modeLabel = state.freqData.continuous
    ? "Continuous [low,high)"
    : "Discrete [low,high]";

  const editEntries = [
    {
      label: `Edit Values (${t.totalN} pts): ${state.freqData.values.join(", ")}`,
      kind: "action",
      run: () => {
        invokeQwertyPrompt({
          mode: "freq-values",
          label: "Enter data values",
          initialValue: state.freqData.values.join(", "),
        });
      },
    },
    {
      label: `Interval Type: ${modeLabel}`,
      kind: "action",
      run: () => {
        state.freqData.continuous = !state.freqData.continuous;
        refreshFrequencyMenuTop();
      },
    },
    {
      label: `Class Size h = ${fmtNum(t.h)}${t.h === 0 ? " (ungrouped, sorted)" : ""}`,
      kind: "action",
      run: () => {
        invokeQwertyPrompt({
          mode: "freq-class-size",
          label: "Enter class size (0 = ungrouped sorted)",
          initialValue: t.h,
        });
      },
    },
    {
      label: `Start Bound = ${fmtNum(t.start)}`,
      kind: "action",
      run: () => {
        invokeQwertyPrompt({
          mode: "freq-start-bound",
          label: "Enter starting class boundary",
          initialValue: t.start,
        });
      },
    },
  ];
  return formatTableAndStatsEntries(t, editEntries);
}

function buildGroupedFrequencyEntries() {
  const t = computeGroupedFrequencyTable();
  const formattedList = formatGroupedClassesText(state.groupedFreqData.classes);
  const editEntries = [
    {
      label: `Edit Classes & Freq (${state.groupedFreqData.classes.length} cls, h=${fmtNum(t.h)}, N=${fmtNum(t.totalN)}): ${formattedList}`,
      kind: "action",
      run: () => {
        invokeQwertyPrompt({
          mode: "grouped-freq-classes",
          label: "Enter classes as low-high:f (e.g. 40-42:5, 43-45:18)",
          initialValue: formattedList,
        });
      },
    },
  ];
  return formatTableAndStatsEntries(t, editEntries);
}

function openFrequencyMenu() {
  pushMenuLevel("FREQUENCY TABLE", buildFrequencyEntries());
}

function openGroupedFrequencyMenu() {
  pushMenuLevel("GROUPED FREQ TABLE", buildGroupedFrequencyEntries());
}

function refreshFrequencyMenuTop() {
  const top = currentMenuLevel();
  if (top && top.title === "FREQUENCY TABLE") {
    top.entries = buildFrequencyEntries();
    top.cursor = Math.min(top.cursor, Math.max(0, top.entries.length - 1));
  }
  renderScreen();
}

function refreshGroupedFrequencyMenuTop() {
  const top = currentMenuLevel();
  if (top && top.title === "GROUPED FREQ TABLE") {
    top.entries = buildGroupedFrequencyEntries();
    top.cursor = Math.min(top.cursor, Math.max(0, top.entries.length - 1));
  }
  renderScreen();
}

function openVarPickerMenu() {
  destroyQwertyInput();
  state.textPrompt = null;
  const names = Object.keys(state.variables);
  const entries = names.map((name) => ({
    label: `${name} = ${state.variables[name]}`,
    kind: "action",
    run: () => {
      closeMenu();
      insertText(name);
    },
  }));

  entries.push({
    label: "Manage Variables in Menu...",
    kind: "branch",
    open: openVariablesMenu,
  });

  state.menuOpen = true;
  state.menuStack = [{ title: "INSERT VARIABLE", cursor: 0, entries }];
  renderScreen();
}

function closeMenu() {
  destroyQwertyInput();
  state.textPrompt = null;
  state.menuOpen = false;
  state.menuStack = [];
  renderScreen();
}

function openFunctionsMenu() {
  const entries = FUNCTION_CATEGORIES.map((cat) => ({
    label: cat.title,
    kind: "branch",
    open: () => {
      pushMenuLevel(
        cat.title.toUpperCase(),
        cat.items.map((fn) => ({
          label: fn.label,
          kind: "action",
          run: () => {
            closeMenu();
            insertText(fn.insert);
          },
        }))
      );
    },
  }));
  pushMenuLevel("FUNCTIONS", entries);
}

function openConstantsMenu() {
  const entries = Object.entries(CONSTANTS).map(([name, val]) => ({
    label: `${name} = ${Number(val.toPrecision(6))}`,
    kind: "action",
    run: () => {
      closeMenu();
      insertText(name);
    },
  }));
  pushMenuLevel("CONSTANTS", entries);
}

function openFormulasMenu() {
  pushMenuLevel("FORMULAS", [
    {
      label: "Statistics (Mean/Med/Mode/SD/QD)",
      kind: "branch",
      open: () => openFormulaBranch("STATISTICS", FORMULAS.statistics),
    },
    {
      label: "Quadratic & Algebra",
      kind: "branch",
      open: () => openFormulaBranch("QUADRATIC & ALGEBRA", FORMULAS.quadratic),
    },
    {
      label: "Linear & Geometry",
      kind: "branch",
      open: () => openFormulaBranch("LINEAR & GEOMETRY", FORMULAS.linear),
    },
  ]);
}

function openFormulaBranch(title, items) {
  const entries = items.map((f) => ({
    label: `${f.name}: ${f.expr}`,
    kind: "branch",
    open: () => openFormulaActions(f),
  }));
  pushMenuLevel(title, entries);
}

function openFormulaActions(formula) {
  const vars = extractFormulaVariables(formula.expr);
  pushMenuLevel(formula.name.toUpperCase(), [
    {
      label: "Paste Formula & Register Vars",
      kind: "action",
      run: () => {
        registerFormulaVariables(formula.expr);
        closeMenu();
        setExpressionDirectly(formula.expr);
        renderScreen();
      },
    },
    {
      label: `Vars (${vars.join(", ") || "none"}) -> Manage`,
      kind: "branch",
      open: () => {
        registerFormulaVariables(formula.expr);
        openVariablesMenu();
      },
    },
    {
      label: `Note: ${formula.note}`,
      kind: "note",
    },
  ]);
}

function openVariablesMenu() {
  destroyQwertyInput();
  state.textPrompt = null;
  const entries = [
    {
      label: "+ New Variable (v1)",
      kind: "action",
      run: () => {
        let idx = 1;
        while (Object.prototype.hasOwnProperty.call(state.variables, `v${idx}`)) {
          idx += 1;
        }
        const freshName = `v${idx}`;
        state.variables[freshName] = 0;
        openSingleVariableMenu(freshName);
      },
    },
  ];

  for (const [name, val] of Object.entries(state.variables)) {
    entries.push({
      label: `${name} = ${val}`,
      kind: "branch",
      open: () => openSingleVariableMenu(name),
    });
  }

  pushMenuLevel("VARIABLES", entries);
}

function openSingleVariableMenu(varName) {
  destroyQwertyInput();
  state.textPrompt = null;

  pushMenuLevel(`VAR: ${varName} = ${state.variables[varName]}`, [
    {
      label: `Set Value (${varName}=...)`,
      kind: "action",
      run: () => {
        closeMenu();
        setExpressionDirectly(`${varName}=`);
        renderScreen();
      },
    },
    {
      label: "Rename Name (QWERTY Keyboard)",
      kind: "action",
      run: () => {
        invokeQwertyRename(varName);
      },
    },
    {
      label: `Insert '${varName}' at Cursor`,
      kind: "action",
      run: () => {
        closeMenu();
        insertText(varName);
      },
    },
    {
      label: `Delete '${varName}'`,
      kind: "action",
      run: () => {
        delete state.variables[varName];
        closeMenu();
      },
    },
  ]);
}

function invokeQwertyRename(varName) {
  invokeQwertyPrompt({
    mode: "rename-var",
    label: `Rename variable ${varName}`,
    initialValue: varName,
    targetVar: varName,
  });
}

function openHelpInfo() {
  pushMenuLevel("GUIDE", [
    { label: "• Stats: mean, median, mode, SD, QD", kind: "note" },
    { label: "• Freq, Grouped & Calc Values update live", kind: "note" },
    { label: "• VAR inserts active variable", kind: "note" },
    { label: "• ▲/▼ history; ◀/▶ cursor |", kind: "note" },
  ]);
}

function setExpressionDirectly(expr) {
  state.expression = expr;
  state.cursorPos = expr.length;
  state.hasEvaluated = false;
  state.historyIndex = -1;
}

function buildDisplayLines() {
  if (state.textPrompt && qwertyInputEl) {
    const lines = [
      `[${state.textPrompt.label} — QWERTY]`,
      `Input: ${qwertyInputEl.value}|`,
      "Enter/SAVE saves | DEL/◀ cancels",
    ];
    if (state.textPrompt.error) {
      lines.push(`ERR: ${state.textPrompt.error}`);
    }
    return lines;
  }

  if (state.menuOpen) {
    const level = currentMenuLevel();
    if (!level) return [""];

    const lines = [`[${level.title} | ◀ Back | OK Go]`];
    level.entries.forEach((entry, idx) => {
      const pointer = idx === level.cursor ? ">" : " ";
      const suffix = entry.kind === "branch" ? " >>" : "";
      lines.push(`${pointer}${entry.label}${suffix}`);
    });
    return lines;
  }

  const lines = [];
  for (const entry of state.history) {
    lines.push(`${entry.expr} = ${entry.result}`);
  }
  lines.push(getEditorLine());

  while (lines.length < state.viewRows) {
    lines.unshift("");
  }
  return lines;
}

function renderScreen() {
  const lines = buildDisplayLines();
  els.grid.textContent = lines.join("\n");
  els.modeBtn.textContent = state.angleMode;

  if (state.menuOpen) {
    const depth = state.menuStack.length;
    els.coords.textContent = `MENU L${depth} | V:${Object.keys(state.variables).length}`;
  } else {
    const histTag =
      state.historyIndex >= 0 ? `H-${state.historyIndex + 1}` : `H${state.history.length}`;
    els.coords.textContent = `CUR ${state.cursorPos} | ${histTag}`;
  }

  syncScrollToBottomAndCursor();
}

function insertText(chunk) {
  if (state.menuOpen) return;

  if (state.hasEvaluated && /^[+\-*/^]$/.test(chunk)) {
    state.expression = `ANS${chunk}`;
    state.cursorPos = state.expression.length;
    state.hasEvaluated = false;
    state.historyIndex = -1;
    renderScreen();
    return;
  }

  if (state.hasEvaluated) {
    state.expression = "";
    state.cursorPos = 0;
    state.hasEvaluated = false;
  }

  const pos = Math.max(0, Math.min(state.cursorPos, state.expression.length));
  state.expression = state.expression.slice(0, pos) + chunk + state.expression.slice(pos);
  state.cursorPos = pos + chunk.length;
  renderScreen();
}

function clearAll() {
  if (state.textPrompt) {
    destroyQwertyInput();
    state.textPrompt = null;
    renderScreen();
    return;
  }
  if (state.menuOpen) {
    closeMenu();
    return;
  }
  state.expression = "";
  state.cursorPos = 0;
  state.hasEvaluated = false;
  state.historyIndex = -1;
  renderScreen();
}

function backspace() {
  if (state.textPrompt) {
    destroyQwertyInput();
    state.textPrompt = null;
    renderScreen();
    return;
  }
  if (state.menuOpen) {
    popMenuLevel();
    return;
  }
  if (state.hasEvaluated) {
    clearAll();
    return;
  }
  if (state.cursorPos <= 0 || state.expression.length === 0) return;
  const pos = state.cursorPos;
  state.expression = state.expression.slice(0, pos - 1) + state.expression.slice(pos);
  state.cursorPos = pos - 1;
  renderScreen();
}

function recallHistory(step) {
  if (state.history.length === 0) return;
  const maxIdx = state.history.length - 1;

  if (step < 0) {
    state.historyIndex =
      state.historyIndex === -1 ? 0 : Math.min(maxIdx, state.historyIndex + 1);
  } else {
    if (state.historyIndex <= 0) {
      state.historyIndex = -1;
      state.expression = "";
      state.cursorPos = 0;
      state.hasEvaluated = false;
      renderScreen();
      return;
    }
    state.historyIndex -= 1;
  }

  const entry = state.history[maxIdx - state.historyIndex];
  state.expression = entry.expr;
  state.cursorPos = state.expression.length;
  state.hasEvaluated = false;
  renderScreen();
}

function moveCursor(delta) {
  state.hasEvaluated = false;
  state.cursorPos = Math.max(
    0,
    Math.min(state.expression.length, state.cursorPos + delta)
  );
  renderScreen();
}

function factorial(n) {
  if (!Number.isInteger(n) || n < 0 || n > 170) {
    throw new Error("fact needs int 0..170");
  }
  let acc = 1;
  for (let i = 2; i <= n; i++) acc *= i;
  return acc;
}

function nPr(n, r) {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error("Bad nPr args");
  }
  return factorial(n) / factorial(n - r);
}

function nCr(n, r) {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error("Bad nCr args");
  }
  return nPr(n, r) / factorial(r);
}

function statMean(nums) {
  if (!nums.length) throw new Error("Need values");
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function statMedian(nums) {
  if (!nums.length) throw new Error("Need values");
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid];
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

function statMode(nums) {
  if (!nums.length) throw new Error("Need values");
  const counts = new Map();
  let bestCount = 0;
  for (const n of nums) {
    const next = (counts.get(n) || 0) + 1;
    counts.set(n, next);
    if (next > bestCount) bestCount = next;
  }
  const modes = [];
  for (const [val, cnt] of counts.entries()) {
    if (cnt === bestCount) modes.push(val);
  }
  return modes[0];
}

function statVariance(nums, sample) {
  if (!nums.length) throw new Error("Need values");
  if (sample && nums.length < 2) throw new Error("Need >= 2 vals");
  const avg = statMean(nums);
  const denom = sample ? nums.length - 1 : nums.length;
  const sumSq = nums.reduce((acc, v) => acc + Math.pow(v - avg, 2), 0);
  return sumSq / denom;
}

function statQuartile(nums, q) {
  if (!nums.length) throw new Error("Need values");
  const sorted = [...nums].sort((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  const lower = sorted.slice(0, half);
  const upper = sorted.length % 2 === 0 ? sorted.slice(half) : sorted.slice(half + 1);
  if (q === 1) return lower.length ? statMedian(lower) : sorted[0];
  if (q === 3) return upper.length ? statMedian(upper) : sorted[sorted.length - 1];
  return statMedian(sorted);
}

function evaluateExpression(raw) {
  const cleaned = raw.trim();
  if (!cleaned) return 0;

  const tokens = tokenize(cleaned);
  let pos = 0;

  function peek() {
    return tokens[pos];
  }

  function consume() {
    return tokens[pos++];
  }

  function parseArgList() {
    const args = [parseExpression()];
    while (peek() && peek().value === ",") {
      consume();
      args.push(parseExpression());
    }
    return args;
  }

  function parseExpression() {
    let value = parseTerm();
    while (peek() && (peek().value === "+" || peek().value === "-")) {
      const op = consume().value;
      const right = parseTerm();
      value = op === "+" ? value + right : value - right;
    }
    return value;
  }

  function parseTerm() {
    let value = parsePower();
    while (peek() && (peek().value === "*" || peek().value === "/")) {
      const op = consume().value;
      const right = parsePower();
      if (op === "/" && right === 0) {
        throw new Error("Div by 0");
      }
      value = op === "*" ? value * right : value / right;
    }
    return value;
  }

  function parsePower() {
    let base = parseUnary();
    if (peek() && peek().value === "^") {
      consume();
      const exponent = parsePower();
      base = Math.pow(base, exponent);
    }
    return base;
  }

  function parseUnary() {
    if (peek() && peek().value === "+") {
      consume();
      return parseUnary();
    }
    if (peek() && peek().value === "-") {
      consume();
      return -parseUnary();
    }
    return parsePrimary();
  }

  function toRadians(angle) {
    return state.angleMode === "DEG" ? (angle * Math.PI) / 180 : angle;
  }

  function fromRadians(rad) {
    return state.angleMode === "DEG" ? (rad * 180) / Math.PI : rad;
  }

  function parsePrimary() {
    const tok = peek();
    if (!tok) throw new Error("Unexpected end");

    if (tok.type === "number") {
      consume();
      return tok.value;
    }

    if (tok.type === "ident") {
      consume();
      const name = tok.value;

      if (peek() && peek().value === "(") {
        consume();
        const args = peek() && peek().value === ")" ? [] : parseArgList();
        if (!peek() || peek().value !== ")") {
          throw new Error("Missing ')'");
        }
        consume();
        return applyFunction(name, args);
      }

      if (name === "ANS") return state.lastAnswer;
      if (Object.prototype.hasOwnProperty.call(CONSTANTS, name)) {
        return CONSTANTS[name];
      }
      if (Object.prototype.hasOwnProperty.call(state.variables, name)) {
        return state.variables[name];
      }
      throw new Error(`Unknown var: ${name}`);
    }

    if (tok.value === "(") {
      consume();
      const val = parseExpression();
      if (!peek() || peek().value !== ")") {
        throw new Error("Missing ')'");
      }
      consume();
      return val;
    }

    throw new Error(`Unexpected: ${tok.value}`);
  }

  function applyFunction(fn, args) {
    const x = args[0];
    switch (fn) {
      case "round": {
        if (args.length < 1 || args.length > 2) throw new Error("round(x[,d])");
        const digits = args.length === 2 ? Math.trunc(args[1]) : 0;
        const factor = Math.pow(10, digits);
        return Math.round(x * factor) / factor;
      }
      case "floor":
        return Math.floor(x);
      case "ceil":
        return Math.ceil(x);
      case "trunc":
        return Math.trunc(x);
      case "sin":
        return Math.sin(toRadians(x));
      case "cos":
        return Math.cos(toRadians(x));
      case "tan":
        return Math.tan(toRadians(x));
      case "asin":
        return fromRadians(Math.asin(x));
      case "acos":
        return fromRadians(Math.acos(x));
      case "atan":
        return fromRadians(Math.atan(x));
      case "sinh":
        return Math.sinh(x);
      case "cosh":
        return Math.cosh(x);
      case "tanh":
        return Math.tanh(x);
      case "sqrt":
        if (x < 0) throw new Error("Sqrt < 0");
        return Math.sqrt(x);
      case "cbrt":
        return Math.cbrt(x);
      case "exp":
        return Math.exp(x);
      case "log":
        if (x <= 0) throw new Error("Log <= 0");
        return Math.log10(x);
      case "ln":
        if (x <= 0) throw new Error("Ln <= 0");
        return Math.log(x);
      case "abs":
        return Math.abs(x);
      case "sign":
        return Math.sign(x);
      case "mod": {
        if (args.length !== 2 || args[1] === 0) throw new Error("Bad mod(a,b)");
        return args[0] - args[1] * Math.floor(args[0] / args[1]);
      }
      case "nPr": {
        if (args.length !== 2) throw new Error("nPr(n,r)");
        return nPr(args[0], args[1]);
      }
      case "nCr": {
        if (args.length !== 2) throw new Error("nCr(n,r)");
        return nCr(args[0], args[1]);
      }
      case "fact": {
        if (args.length !== 1) throw new Error("fact(n)");
        return factorial(x);
      }
      case "mean_list":
        return statMean(args);
      case "median_list":
        return statMedian(args);
      case "mode_list":
        return statMode(args);
      case "var_sample":
        return statVariance(args, true);
      case "sd_sample":
        return Math.sqrt(statVariance(args, true));
      case "var_pop":
        return statVariance(args, false);
      case "sd_pop":
        return Math.sqrt(statVariance(args, false));
      case "q1_list":
        return statQuartile(args, 1);
      case "q3_list":
        return statQuartile(args, 3);
      case "iqr_list":
        return statQuartile(args, 3) - statQuartile(args, 1);
      case "q_dev":
        return (statQuartile(args, 3) - statQuartile(args, 1)) / 2;
      case "range_list": {
        if (!args.length) throw new Error("Need values");
        return Math.max(...args) - Math.min(...args);
      }
      default:
        throw new Error(`Unknown fn: ${fn}`);
    }
  }

  const result = parseExpression();
  if (pos < tokens.length) {
    throw new Error("Trailing input");
  }
  if (!Number.isFinite(result)) {
    throw new Error("Non-finite");
  }
  return Number(result.toPrecision(12));
}

function tokenize(input) {
  const tokens = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      let numStr = "";
      while (i < input.length && /[0-9.]/.test(input[i])) {
        numStr += input[i++];
      }
      const parsed = Number(numStr);
      if (Number.isNaN(parsed)) throw new Error(`Bad num: ${numStr}`);
      tokens.push({ type: "number", value: parsed });
      continue;
    }

    if (/[a-zA-Z_]/.test(ch)) {
      let ident = "";
      while (i < input.length && /[a-zA-Z0-9_]/.test(input[i])) {
        ident += input[i++];
      }
      tokens.push({ type: "ident", value: ident });
      continue;
    }

    if ("+-*/^(),".includes(ch)) {
      tokens.push({ type: "op", value: ch });
      i++;
      continue;
    }

    throw new Error(`Bad char: ${ch}`);
  }

  return tokens;
}

function handleEvaluate() {
  const trimmed = state.expression.trim();
  if (!trimmed) return;

  try {
    const assignMatch = trimmed.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+)$/);
    if (assignMatch) {
      const varName = assignMatch[1];
      if (varName === "ANS" || Object.prototype.hasOwnProperty.call(CONSTANTS, varName)) {
        throw new Error(`Cannot overwrite ${varName}`);
      }
      const val = evaluateExpression(assignMatch[2]);
      state.variables[varName] = val;
      state.lastAnswer = val;
      state.history.push({ expr: `${varName} = ${assignMatch[2].trim()}`, result: val });
      state.expression = String(val);
      state.cursorPos = state.expression.length;
      state.historyIndex = -1;
      state.hasEvaluated = true;
      renderScreen();
      return;
    }

    const result = evaluateExpression(trimmed);
    state.history.push({ expr: trimmed, result });
    state.lastAnswer = result;
    state.expression = String(result);
    state.cursorPos = state.expression.length;
    state.historyIndex = -1;
    state.hasEvaluated = true;
  } catch (err) {
    state.expression = `ERR: ${err.message}`;
    state.cursorPos = state.expression.length;
    state.hasEvaluated = true;
  }
  renderScreen();
}

function toggleAngleMode() {
  state.angleMode = state.angleMode === "DEG" ? "RAD" : "DEG";
  renderScreen();
}

function toggleMenu() {
  if (state.menuOpen) {
    closeMenu();
  } else {
    openMenu();
  }
}

function handleNav(direction) {
  if (state.textPrompt && qwertyInputEl) {
    if (direction === "select" || direction === "right") {
      qwertyInputEl.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", cancelable: true }));
      return;
    }
    if (direction === "left") {
      destroyQwertyInput();
      state.textPrompt = null;
      renderScreen();
      return;
    }
  }

  if (state.menuOpen) {
    const level = currentMenuLevel();
    if (!level) return;

    if (direction === "up") {
      level.cursor = (level.cursor - 1 + level.entries.length) % level.entries.length;
      renderScreen();
      return;
    }
    if (direction === "down") {
      level.cursor = (level.cursor + 1) % level.entries.length;
      renderScreen();
      return;
    }
    if (direction === "left") {
      popMenuLevel();
      return;
    }
    if (direction === "select" || direction === "right") {
      const chosen = level.entries[level.cursor];
      if (!chosen) return;
      if (chosen.kind === "branch" || chosen.kind === "info") {
        chosen.open();
      } else if (chosen.kind === "action") {
        chosen.run();
      }
      return;
    }
    return;
  }

  if (direction === "up") recallHistory(-1);
  if (direction === "down") recallHistory(1);
  if (direction === "left") moveCursor(-1);
  if (direction === "right") moveCursor(1);
  if (direction === "select") handleEvaluate();
}

els.modeBtn.addEventListener("click", toggleAngleMode);
els.menuBtn.addEventListener("click", toggleMenu);

document.querySelectorAll("[data-nav]").forEach((btn) => {
  btn.addEventListener("click", () => handleNav(btn.dataset.nav));
});

document.querySelectorAll("[data-insert]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (state.menuOpen || state.textPrompt) return;
    if (state.expression.startsWith("ERR:")) {
      state.expression = "";
      state.cursorPos = 0;
      state.hasEvaluated = false;
    }
    insertText(btn.dataset.insert);
  });
});

document.querySelectorAll("[data-action]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const action = btn.dataset.action;
    if (action === "clear") clearAll();
    if (action === "backspace") backspace();
    if (action === "evaluate") handleEvaluate();
    if (action === "var-menu") openVarPickerMenu();
  });
});

window.addEventListener("resize", () => {
  fitDisplayGrid();
  renderScreen();
});

fitDisplayGrid();
renderScreen();