// Rich, Realistic Indian NSE & Macro Sandbox Datasets (2016–2026)
// Synthesizes institutional data patterns from:
// - heysanjeevv/market-lab (VolumeLens / delivery surges)
// - marketcalls/fii-dii-data (EOD FII/DII flows & participant F&O OI)
// - sueun-dev/global-money-flow-map & Bullrun-Forever/capital-rotation-dashboard
// - vishalmdi/indian-stocks-mcp (10Y OHLCV historical regimes)
// - Prasad1612/NseKit-MCP, afthabvp/indian-market-mcp, manitgupta/NSE-MCP, Sparker0i/indian-stock-mcp-agent

export type MarketSymbol =
  | 'NIFTY50'
  | 'NIFTYAUTO'
  | 'NIFTYBANK'
  | 'CRISILDEBT'
  | 'BAJAJ-AUTO'
  | 'HDFCBANK'
  | 'SUNPHARMA'
  | 'RELIANCE'
  | 'TCS'
  | 'TATAMOTORS';
export type LookbackRange = '1Y' | '5Y' | '10Y';

export interface TopNseStockRow {
  symbol: string;
  chartKey?: MarketSymbol;
  name: string;
  sector: string;
  ltp: number;
  dayChangePct: number;
  oneYearReturnPct: number;
  deliveryPct: number;
  volRatio: number;
  status: 'TOP_ACCUMULATION' | 'STEADY' | 'WEAKENING_OUTFLOW';
  institutionalNote: string;
  whyNotIn24mGoal: string;
}

export interface OhlcCandle {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;       // Relative index volume (in Cr / units)
  avgVol20d: number;
  deliveryPct: number;  // NSE EOD delivery %
  fiiNetCr: number;
  diiNetCr: number;
  rsi: number;
  vwap: number;
  regimeTag: string;
  institutionalEvent?: {
    type: 'ACCUMULATION' | 'DISTRIBUTION' | 'DELIVERY_SPIKE' | 'POLICY_PIVOT';
    label: string;
  };
}

export interface HistoricalRegimeRecord {
  period: string;
  event: string;
  niftyMaxDrawdownPct: number;
  recoveryMonths: number;
  shortDebt1YReturnPct: number;
  goalLesson: string;
  goalLessonHinglish: string;
}

export interface FiiDiiDay {
  day: string;
  fiiCashCr: number;
  diiCashCr: number;
  netInstCr: number;
  fiiFoLongPct: number;
  retailFoLongPct: number;
  niftyClose: number;
  regime: 'DII_ABSORPTION' | 'BOTH_BUYING' | 'FII_SELLOFF' | 'CONSOLIDATION';
}

export interface SectorRotationRow {
  sector: string;
  assetClass: 'Equity Sector' | 'Fixed Income' | 'Commodity';
  weeklyFlowCr: number;
  deliveryPct: number;
  deliveryVs20d: number; // + or - percentage points vs 20d avg
  volumeRatio: number;   // e.g. 1.45x 20-day baseline
  stage: 'Accumulation' | 'Leading' | 'Weakening' | 'Distribution';
  oneYearReturnPct: number;
  goalRelevance: string;
}

export interface NewsMacroItem {
  id: string;
  date: string;
  source: 'Moneycontrol' | 'Economic Times' | 'LiveMint' | 'RBI Press Release' | 'SIAM Auto Index';
  headline: string;
  headlineHinglish: string;
  category: 'RBI & Rates' | 'Goal Inflation' | 'FII/DII Flows' | 'Macro & Crude' | 'Earnings';
  signalClass: 'Tailwind' | 'Headwind' | 'Noise — Ignore';
  sentimentScore: number; // -1 to +1
  impactType: 'rbi_cut' | 'auto_inflation' | 'fii_outflow' | 'crude_drop' | 'it_earnings' | 'gold_hedge';
  takeaway: string;
  takeawayHinglish: string;
}

export interface MfCategoryXray {
  category: string;
  suitableHorizon: string;
  aumBloatRisk: 'Low' | 'Moderate' | 'High';
  valuationPercentile: number; // 0-100
  durationCreditRisk: string;
  max1YHistoricalDrawdownPct: number;
  overlapWarning: string;
  suitabilityFor24m: 'Core Fit' | 'Optional Capped Sleeve' | 'Avoid (<36m)';
}

export const DATA_SNAPSHOT_TIMESTAMP = '28 Dec 2026 · 18:15 IST (EOD Licensed Feed Sandbox)';

// 10-Year Historical NSE Regimes (2016–2026) for backend verification gate
export const TEN_YEAR_NSE_REGIMES: HistoricalRegimeRecord[] = [
  {
    period: 'Nov 2016 – Feb 2017',
    event: 'Demonetization Liquidity Shock',
    niftyMaxDrawdownPct: -11.8,
    recoveryMonths: 5,
    shortDebt1YReturnPct: 7.4,
    goalLesson: 'Short-term cash needs stayed intact in Debt/Liquid while equity dipped 12%.',
    goalLessonHinglish: 'Notebandi mein equity 12% giri par Debt/Liquid goal safe raha.',
  },
  {
    period: 'Sep 2018 – Oct 2018',
    event: 'IL&FS / NBFC Credit Stress',
    niftyMaxDrawdownPct: -14.6,
    recoveryMonths: 7,
    shortDebt1YReturnPct: 6.9,
    goalLesson: 'AAA/Sovereign short-duration debt beat credit-risk funds; quality matters in debt.',
    goalLessonHinglish: 'Credit-risk debt se bachein — sirf high-quality AAA/Liquid debt chunein.',
  },
  {
    period: 'Feb 2020 – Mar 2020',
    event: 'COVID-19 Global Crash',
    niftyMaxDrawdownPct: -38.4,
    recoveryMonths: 9,
    shortDebt1YReturnPct: 7.8,
    goalLesson: 'Anyone needing a bike/deposit in mid-2020 with 100% equity lost ~35%; glide-path protection saved deadlines.',
    goalLessonHinglish: '2020 mein 100% equity wale short-term goals 35% toot gaye — glide path ne deadlines bachayi.',
  },
  {
    period: 'Oct 2021 – Jun 2022',
    event: 'Global Inflation & RBI +250 bps Hike Cycle',
    niftyMaxDrawdownPct: -17.2,
    recoveryMonths: 13,
    shortDebt1YReturnPct: 5.4,
    goalLesson: 'Equity stayed flat/negative for 13 months while short-duration debt reset higher into 7%+ yields.',
    goalLessonHinglish: '13 mahine equity ruk gayi thi, jabki short-term debt higher yields par pahunch gaya.',
  },
  {
    period: 'Jun 2024',
    event: 'Election Result Single-Day Volatility',
    niftyMaxDrawdownPct: -8.5,
    recoveryMonths: 1,
    shortDebt1YReturnPct: 7.2,
    goalLesson: 'Retail panic sellers locked losses on a 1-day shock while DIIs absorbed flows.',
    goalLessonHinglish: '1 din ke shock mein panic sell karne walon ka nuksan hua, DIIs ne market sambhala.',
  },
  {
    period: 'Oct 2024 – Mar 2025',
    event: 'Historic FII Outflow Wave vs. Domestic SIP Shield',
    niftyMaxDrawdownPct: -15.4,
    recoveryMonths: 11,
    shortDebt1YReturnPct: 7.3,
    goalLesson: 'Small/mid-caps fell 22%–28%; WhatsApp "30% guaranteed" tips wrecked 1–2 year savers.',
    goalLessonHinglish: 'Small-cap 25%+ gire — WhatsApp "30% guaranteed" tips ne short-term savers ko phasaya.',
  },
  {
    period: '2025 – Dec 2026',
    event: 'RBI Rate Normalization & Domestic Broadening',
    niftyMaxDrawdownPct: -6.8,
    recoveryMonths: 3,
    shortDebt1YReturnPct: 7.0,
    goalLesson: 'Disciplined asset-class matching beat market-timing in 9 out of 10 rolling 24-month windows.',
    goalLessonHinglish: '10 mein se 9 rolling 24-month windows mein sahi asset-class matching timing se jeeti.',
  },
];

// Deterministic realistic OHLC candle generator for NIFTY50, NIFTYAUTO, NIFTYBANK, CRISILDEBT
function generateCandles(
  symbol: MarketSymbol,
  range: LookbackRange
): OhlcCandle[] {
  const configs: Record<
    MarketSymbol,
    { start10Y: number; start5Y: number; start1Y: number; end: number; volBase: number; delivBase: number; driftNoise: number }
  > = {
    NIFTY50: { start10Y: 8200, start5Y: 17350, start1Y: 23800, end: 26420, volBase: 280, delivBase: 51, driftNoise: 0.032 },
    NIFTYAUTO: { start10Y: 9100, start5Y: 11200, start1Y: 23100, end: 26850, volBase: 140, delivBase: 54, driftNoise: 0.038 },
    NIFTYBANK: { start10Y: 18500, start5Y: 36800, start1Y: 51400, end: 56240, volBase: 320, delivBase: 48, driftNoise: 0.036 },
    CRISILDEBT: { start10Y: 2620, start5Y: 3820, start1Y: 5040, end: 5395, volBase: 95, delivBase: 86, driftNoise: 0.004 },
    'BAJAJ-AUTO': { start10Y: 2650, start5Y: 3420, start1Y: 8450, end: 10180, volBase: 85, delivBase: 61, driftNoise: 0.044 },
    HDFCBANK: { start10Y: 615, start5Y: 1480, start1Y: 1640, end: 1945, volBase: 210, delivBase: 64, driftNoise: 0.034 },
    SUNPHARMA: { start10Y: 630, start5Y: 840, start1Y: 1690, end: 2040, volBase: 92, delivBase: 63, driftNoise: 0.036 },
    RELIANCE: { start10Y: 540, start5Y: 1180, start1Y: 1295, end: 1410, volBase: 195, delivBase: 55, driftNoise: 0.037 },
    TCS: { start10Y: 1190, start5Y: 3680, start1Y: 4210, end: 3985, volBase: 130, delivBase: 47, driftNoise: 0.039 },
    TATAMOTORS: { start10Y: 470, start5Y: 485, start1Y: 945, end: 812, volBase: 180, delivBase: 38, driftNoise: 0.052 },
  };

  const cfg = configs[symbol];
  const count = range === '1Y' ? 24 : range === '5Y' ? 30 : 36;
  const startPrice = range === '1Y' ? cfg.start1Y : range === '5Y' ? cfg.start5Y : cfg.start10Y;
  const endPrice = cfg.end;

  const candles: OhlcCandle[] = [];
  let prevClose = startPrice;
  const seedOffset = symbol.length * 17 + range.length * 31;

  for (let i = 0; i < count; i++) {
    const progress = i / (count - 1);
    const targetTrend = startPrice * Math.pow(endPrice / startPrice, progress);

    // Inject realistic historical regime dips for 10Y / 5Y / 1Y
    let regimeShock = 0;
    let regimeTag = 'Steady Expansion';
    let institutionalEvent: OhlcCandle['institutionalEvent'] = undefined;

    if (range === '10Y' && symbol !== 'CRISILDEBT') {
      if (i === 13) {
        regimeShock = -0.24;
        regimeTag = 'Mar 2020 COVID Crash';
        institutionalEvent = { type: 'DISTRIBUTION', label: 'FII Panic Exit (-₹62k Cr)' };
      } else if (i === 15) {
        regimeShock = 0.08;
        regimeTag = 'Liquidity Recovery';
        institutionalEvent = { type: 'ACCUMULATION', label: 'DII + Global Inflow Surge' };
      } else if (i === 21) {
        regimeShock = -0.11;
        regimeTag = '2022 RBI Rate Hike Cycle';
        institutionalEvent = { type: 'POLICY_PIVOT', label: 'RBI +250 bps Tightening' };
      } else if (i === 29) {
        regimeShock = -0.09;
        regimeTag = 'Q4 2024 FII Selloff';
        institutionalEvent = { type: 'DELIVERY_SPIKE', label: 'DII SIP Absorption (+64% Deliv)' };
      } else if (i === 33) {
        regimeTag = '2026 Rate Normalization';
        institutionalEvent = { type: 'ACCUMULATION', label: 'Institutional Accumulation' };
      }
    } else if (range === '5Y' && symbol !== 'CRISILDEBT') {
      if (i === 4) {
        regimeShock = -0.11;
        regimeTag = '2022 Rate Hike Pullback';
        institutionalEvent = { type: 'POLICY_PIVOT', label: 'RBI Rate Hike Cycle' };
      } else if (i === 17) {
        regimeShock = -0.04;
        regimeTag = 'Jun 2024 Election Vol';
        institutionalEvent = { type: 'DELIVERY_SPIKE', label: 'Record NSE Delivery Spike' };
      } else if (i === 21) {
        regimeShock = -0.10;
        regimeTag = 'FII Outflow Wave';
        institutionalEvent = { type: 'DISTRIBUTION', label: 'FII Outflow vs DII Shield' };
      } else if (i === 27) {
        regimeTag = '2026 Institutional Support';
        institutionalEvent = { type: 'ACCUMULATION', label: 'Smart Money Accumulation' };
      }
    } else if (range === '1Y' && symbol !== 'CRISILDEBT') {
      if (i === 5) {
        regimeShock = -0.045;
        regimeTag = 'Q1 Earnings Consolidation';
        institutionalEvent = { type: 'DISTRIBUTION', label: 'FII Cash Outflow' };
      } else if (i === 11) {
        regimeShock = 0.032;
        regimeTag = 'Monsoon & RBI Pivot';
        institutionalEvent = { type: 'POLICY_PIVOT', label: 'RBI Neutral-to-Cut Signal' };
      } else if (i === 17) {
        regimeShock = -0.035;
        regimeTag = 'Global Yield Spike';
        institutionalEvent = { type: 'DELIVERY_SPIKE', label: 'DII Delivery Surge (61%)' };
      } else if (i === 21) {
        regimeTag = 'Festive Demand & Flows';
        institutionalEvent = { type: 'ACCUMULATION', label: 'Institutional Accumulation' };
      }
    } else if (symbol === 'CRISILDEBT') {
      regimeTag = 'Low-Vol Accrual Curve';
      if (i === Math.floor(count * 0.6)) {
        institutionalEvent = { type: 'POLICY_PIVOT', label: 'RBI Accrual Yield Lock (~7%)' };
      }
    }

    // Deterministic pseudo-wave
    const wave = Math.sin((i + 1) * 1.37 + seedOffset) * cfg.driftNoise * 0.6;
    const open = i === 0 ? startPrice : prevClose;
    const rawClose =
      i === count - 1
        ? endPrice
        : targetTrend * (1 + wave + regimeShock);

    const close = Math.round(rawClose);
    const bodySpan = Math.abs(close - open);
    const wickPad = Math.max(
      Math.round(open * (cfg.driftNoise * 0.35)),
      Math.round(bodySpan * 0.45)
    );
    const high = Math.max(open, close) + wickPad;
    const low = Math.max(100, Math.min(open, close) - Math.round(wickPad * 0.9));

    const volMult = institutionalEvent ? 1.55 : 0.85 + Math.abs(Math.cos(i * 1.9 + seedOffset)) * 0.45;
    const volume = Math.round(cfg.volBase * volMult);
    const deliveryPct = Number(
      Math.min(
        92,
        Math.max(32, cfg.delivBase + (institutionalEvent?.type === 'DELIVERY_SPIKE' ? 11 : Math.sin(i + seedOffset) * 6))
      ).toFixed(1)
    );

    const fiiNetCr =
      institutionalEvent?.type === 'DISTRIBUTION'
        ? -4850
        : institutionalEvent?.type === 'ACCUMULATION'
          ? 2450
          : Math.round(Math.sin(i * 1.6 + seedOffset) * 2400 - 400);
    const diiNetCr = Math.round(Math.max(450, -fiiNetCr * 0.82 + 1250 + Math.cos(i) * 600));
    const rsi = Number(
      Math.min(76, Math.max(28, 52 + (close - open) / Math.max(1, open) * 280 + Math.sin(i) * 8)).toFixed(1)
    );

    // Label date cleanly
    let dateLabel = '';
    if (range === '10Y') {
      const year = 2017 + Math.floor((i / count) * 10);
      const q = (i % 4) + 1;
      dateLabel = `Q${q}'${String(year).slice(-2)}`;
    } else if (range === '5Y') {
      const totalM = 60;
      const mOffset = Math.round((i / (count - 1)) * totalM);
      const d = new Date(2021, 11 + mOffset, 1);
      dateLabel = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    } else {
      const d = new Date(2026, Math.floor(i / 2), i % 2 === 0 ? 10 : 24);
      dateLabel = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    }

    candles.push({
      date: dateLabel,
      open: Math.round(open),
      high: Math.round(high),
      low: Math.round(low),
      close,
      volume,
      avgVol20d: cfg.volBase,
      deliveryPct,
      fiiNetCr,
      diiNetCr,
      rsi,
      vwap: Math.round((high + low + close) / 3),
      regimeTag,
      institutionalEvent,
    });

    prevClose = close;
  }

  return candles;
}

export const OHLC_SANDBOX: Record<MarketSymbol, Record<LookbackRange, OhlcCandle[]>> = {
  NIFTY50: {
    '1Y': generateCandles('NIFTY50', '1Y'),
    '5Y': generateCandles('NIFTY50', '5Y'),
    '10Y': generateCandles('NIFTY50', '10Y'),
  },
  NIFTYAUTO: {
    '1Y': generateCandles('NIFTYAUTO', '1Y'),
    '5Y': generateCandles('NIFTYAUTO', '5Y'),
    '10Y': generateCandles('NIFTYAUTO', '10Y'),
  },
  NIFTYBANK: {
    '1Y': generateCandles('NIFTYBANK', '1Y'),
    '5Y': generateCandles('NIFTYBANK', '5Y'),
    '10Y': generateCandles('NIFTYBANK', '10Y'),
  },
  CRISILDEBT: {
    '1Y': generateCandles('CRISILDEBT', '1Y'),
    '5Y': generateCandles('CRISILDEBT', '5Y'),
    '10Y': generateCandles('CRISILDEBT', '10Y'),
  },
  'BAJAJ-AUTO': {
    '1Y': generateCandles('BAJAJ-AUTO', '1Y'),
    '5Y': generateCandles('BAJAJ-AUTO', '5Y'),
    '10Y': generateCandles('BAJAJ-AUTO', '10Y'),
  },
  HDFCBANK: {
    '1Y': generateCandles('HDFCBANK', '1Y'),
    '5Y': generateCandles('HDFCBANK', '5Y'),
    '10Y': generateCandles('HDFCBANK', '10Y'),
  },
  SUNPHARMA: {
    '1Y': generateCandles('SUNPHARMA', '1Y'),
    '5Y': generateCandles('SUNPHARMA', '5Y'),
    '10Y': generateCandles('SUNPHARMA', '10Y'),
  },
  RELIANCE: {
    '1Y': generateCandles('RELIANCE', '1Y'),
    '5Y': generateCandles('RELIANCE', '5Y'),
    '10Y': generateCandles('RELIANCE', '10Y'),
  },
  TCS: {
    '1Y': generateCandles('TCS', '1Y'),
    '5Y': generateCandles('TCS', '5Y'),
    '10Y': generateCandles('TCS', '10Y'),
  },
  TATAMOTORS: {
    '1Y': generateCandles('TATAMOTORS', '1Y'),
    '5Y': generateCandles('TATAMOTORS', '5Y'),
    '10Y': generateCandles('TATAMOTORS', '10Y'),
  },
};

// Top NSE Stocks Institutional Radar (Educational EOD Snapshot — Top Accumulating vs Weakening)
export const TOP_NSE_STOCKS_RADAR: TopNseStockRow[] = [
  {
    symbol: 'SUNPHARMA',
    chartKey: 'SUNPHARMA',
    name: 'Sun Pharmaceutical',
    sector: 'Pharma',
    ltp: 2040,
    dayChangePct: 2.15,
    oneYearReturnPct: 20.7,
    deliveryPct: 64.2,
    volRatio: 1.54,
    status: 'TOP_ACCUMULATION',
    institutionalNote: 'Strong DII + FII delivery accumulation (64% vs 55% 20D avg)',
    whyNotIn24mGoal: 'Single stock can still drop 20% on FDA/regulatory news — use diversified MF only.',
  },
  {
    symbol: 'BAJAJ-AUTO',
    chartKey: 'BAJAJ-AUTO',
    name: 'Bajaj Auto Ltd',
    sector: 'Auto & 2W',
    ltp: 10180,
    dayChangePct: 1.84,
    oneYearReturnPct: 20.5,
    deliveryPct: 61.8,
    volRatio: 1.48,
    status: 'TOP_ACCUMULATION',
    institutionalNote: 'Festive 2W margins + export volume breakout; high institutional delivery',
    whyNotIn24mGoal: 'Great gauge of bike inflation, NOT a safe place to park 24-month bike money.',
  },
  {
    symbol: 'HDFCBANK',
    chartKey: 'HDFCBANK',
    name: 'HDFC Bank Ltd',
    sector: 'Banking',
    ltp: 1945,
    dayChangePct: 1.32,
    oneYearReturnPct: 18.6,
    deliveryPct: 65.4,
    volRatio: 1.41,
    status: 'TOP_ACCUMULATION',
    institutionalNote: 'Steady DII SIP anchor + improving deposit-credit ratio',
    whyNotIn24mGoal: 'Already represented inside NIFTY 50 Index MF — no need for single-stock concentration.',
  },
  {
    symbol: 'BHARTIARTL',
    name: 'Bharti Airtel Ltd',
    sector: 'Telecom',
    ltp: 1790,
    dayChangePct: 1.05,
    oneYearReturnPct: 16.9,
    deliveryPct: 59.5,
    volRatio: 1.22,
    status: 'TOP_ACCUMULATION',
    institutionalNote: 'ARPU expansion driving steady institutional holding',
    whyNotIn24mGoal: 'Covered automatically in Large-Cap Index; single stocks violate Ruleset v2.4.',
  },
  {
    symbol: 'RELIANCE',
    chartKey: 'RELIANCE',
    name: 'Reliance Industries',
    sector: 'Energy & Retail',
    ltp: 1410,
    dayChangePct: 0.42,
    oneYearReturnPct: 8.9,
    deliveryPct: 55.2,
    volRatio: 1.08,
    status: 'STEADY',
    institutionalNote: 'Range-bound consolidation; neutral FII/DII positioning',
    whyNotIn24mGoal: 'Can stay sideways for 12–18 months — unsuitable for fixed-date goals.',
  },
  {
    symbol: 'ITC',
    name: 'ITC Limited',
    sector: 'FMCG',
    ltp: 492,
    dayChangePct: -0.18,
    oneYearReturnPct: 5.4,
    deliveryPct: 54.1,
    volRatio: 0.92,
    status: 'STEADY',
    institutionalNote: 'Defensive dividend profile; muted institutional momentum',
    whyNotIn24mGoal: 'Low-growth equity still carries equity crash risk without beating 7% Debt reliably over 24m.',
  },
  {
    symbol: 'TCS',
    chartKey: 'TCS',
    name: 'Tata Consultancy Services',
    sector: 'IT Services',
    ltp: 3985,
    dayChangePct: -1.14,
    oneYearReturnPct: -5.3,
    deliveryPct: 46.8,
    volRatio: 1.33,
    status: 'WEAKENING_OUTFLOW',
    institutionalNote: 'FII tech outflow on US macro/AI spend caution; below 20D delivery avg',
    whyNotIn24mGoal: 'Proves why even blue-chip stocks can be negative over a 1-year window!',
  },
  {
    symbol: 'TATAMOTORS',
    chartKey: 'TATAMOTORS',
    name: 'Tata Motors Ltd',
    sector: 'Auto (Global)',
    ltp: 812,
    dayChangePct: -2.06,
    oneYearReturnPct: -14.1,
    deliveryPct: 38.4,
    volRatio: 1.65,
    status: 'WEAKENING_OUTFLOW',
    institutionalNote: 'High-volume distribution on JLR margin pressure; low delivery % (38%)',
    whyNotIn24mGoal: 'Down -14% in 1 year — shows why chasing last year’s top stock wrecks short-term goals.',
  },
];

// 45-Day Rolling EOD FII vs DII Flow Matrix (marketcalls/fii-dii-data pattern)
export const FII_DII_45_DAYS: FiiDiiDay[] = Array.from({ length: 45 }, (_, idx) => {
  const dayNum = idx + 1;
  const dateObj = new Date(2026, 10, 1 + Math.floor((idx * 57) / 45));
  const day = dateObj.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

  // Realistic Indian market story: FII periodic outflows absorbed by steady DII SIP inflows
  const wave = Math.sin(idx * 0.42);
  const fiiCashCr =
    idx >= 36 && idx <= 41
      ? Math.round(-2900 - Math.abs(Math.sin(idx)) * 1300) // Recent FII sell-off spike
      : idx >= 42
        ? Math.round(-850 + (idx - 42) * 900) // Stabilizing
        : Math.round(wave * 2100 - 750);

  const diiCashCr = Math.round(
    Math.max(650, -fiiCashCr * 0.88 + 1400 + Math.cos(idx * 0.5) * 550)
  );
  const netInstCr = fiiCashCr + diiCashCr;
  const fiiFoLongPct = Number(Math.max(24, Math.min(68, 44 + wave * 14 + (fiiCashCr > 0 ? 6 : -5))).toFixed(1));
  const retailFoLongPct = Number(Math.max(35, Math.min(78, 62 - wave * 9)).toFixed(1));
  const niftyClose = Math.round(25650 + idx * 17 + Math.sin(idx * 0.35) * 320);

  let regime: FiiDiiDay['regime'] = 'CONSOLIDATION';
  if (fiiCashCr < -1500 && diiCashCr > 1800) regime = 'DII_ABSORPTION';
  else if (fiiCashCr > 800 && diiCashCr > 800) regime = 'BOTH_BUYING';
  else if (fiiCashCr < -2000 && netInstCr < -800) regime = 'FII_SELLOFF';

  return {
    day: `${day}`,
    fiiCashCr,
    diiCashCr,
    netInstCr,
    fiiFoLongPct,
    retailFoLongPct,
    niftyClose,
    regime,
  };
});

// NSE Sector & Asset-Class Capital Rotation Heatmap (VolumeLens + Capital Rotation pattern)
export const SECTOR_ROTATION_DATA: SectorRotationRow[] = [
  {
    sector: 'Short-Duration Debt & T-Bills',
    assetClass: 'Fixed Income',
    weeklyFlowCr: 6420,
    deliveryPct: 91.2,
    deliveryVs20d: 4.1,
    volumeRatio: 1.24,
    stage: 'Accumulation',
    oneYearReturnPct: 7.2,
    goalRelevance: 'CORE SHIELD for 6–36m goals (Bike/Camera/Deposit)',
  },
  {
    sector: 'NIFTY Banking & Financials',
    assetClass: 'Equity Sector',
    weeklyFlowCr: 3180,
    deliveryPct: 58.6,
    deliveryVs20d: 6.4,
    volumeRatio: 1.48,
    stage: 'Leading',
    oneYearReturnPct: 12.8,
    goalRelevance: 'Large-cap core only for 19–36m opt-in equity sleeve',
  },
  {
    sector: 'NIFTY Auto & Two-Wheelers',
    assetClass: 'Equity Sector',
    weeklyFlowCr: 1840,
    deliveryPct: 56.2,
    deliveryVs20d: 5.1,
    volumeRatio: 1.36,
    stage: 'Accumulation',
    oneYearReturnPct: 14.5,
    goalRelevance: 'Watch price-hike CPI impact on Aarav’s Bike target!',
  },
  {
    sector: 'NIFTY Pharma & Healthcare',
    assetClass: 'Equity Sector',
    weeklyFlowCr: 1290,
    deliveryPct: 61.4,
    deliveryVs20d: 3.8,
    volumeRatio: 1.18,
    stage: 'Leading',
    oneYearReturnPct: 15.2,
    goalRelevance: 'Defensive equity tilt; still volatile inside <12m window',
  },
  {
    sector: 'Gold ETF / Sovereign Hedge',
    assetClass: 'Commodity',
    weeklyFlowCr: 2150,
    deliveryPct: 74.5,
    deliveryVs20d: 7.2,
    volumeRatio: 1.52,
    stage: 'Accumulation',
    oneYearReturnPct: 11.4,
    goalRelevance: 'Optional 5% hedge for 25–36m goals; volatile over 6m',
  },
  {
    sector: 'NIFTY IT Services',
    assetClass: 'Equity Sector',
    weeklyFlowCr: -1640,
    deliveryPct: 49.1,
    deliveryVs20d: -3.2,
    volumeRatio: 1.31,
    stage: 'Weakening',
    oneYearReturnPct: 4.1,
    goalRelevance: 'US rate sensitivity — noise for INR-denominated domestic goals',
  },
  {
    sector: 'NIFTY FMCG',
    assetClass: 'Equity Sector',
    weeklyFlowCr: -420,
    deliveryPct: 53.8,
    deliveryVs20d: -1.4,
    volumeRatio: 0.94,
    stage: 'Weakening',
    oneYearReturnPct: 5.8,
    goalRelevance: 'Low beta; muted earnings growth vs. valuations',
  },
  {
    sector: 'Small-Cap & High-Beta Midcap',
    assetClass: 'Equity Sector',
    weeklyFlowCr: -2890,
    deliveryPct: 39.4,
    deliveryVs20d: -6.8,
    volumeRatio: 1.62,
    stage: 'Distribution',
    oneYearReturnPct: -4.2,
    goalRelevance: 'BLOCKED for 6–36m goals (25%–35% historical drawdowns)',
  },
];

// Daily Indian Financial News & Macro Pulse Feed
export const DAILY_NEWS_FEED: NewsMacroItem[] = [
  {
    id: 'news_1',
    date: '28 Dec 2026 · 16:40 IST',
    source: 'SIAM Auto Index',
    headline: 'Two-wheeler OEMs announce 3%–5% January 2027 ex-showroom price revision on OBD-2B & alloy costs',
    headlineHinglish: 'January 2027 se two-wheeler companies ne 3%–5% price hike announce kiya',
    category: 'Goal Inflation',
    signalClass: 'Headwind',
    sentimentScore: -0.45,
    impactType: 'auto_inflation',
    takeaway: 'Directly relevant to vehicle goals: verify your goal inflation slider stays ≥ 5%/yr instead of using generic CPI.',
    takeawayHinglish: 'Bike goal ke liye direct relevance: apna inflation rate kam se kam 5%–6% par rakhein.',
  },
  {
    id: 'news_2',
    date: '28 Dec 2026 · 15:55 IST',
    source: 'Moneycontrol',
    headline: 'FIIs sell ₹3,240 Cr in NSE cash segment; Domestic Institutional Investors (DIIs) absorb ₹3,610 Cr via SIP flows',
    headlineHinglish: 'FIIs ne ₹3,240 Cr becha, par DIIs ne SIP flows se ₹3,610 Cr kharid kar market sambhala',
    category: 'FII/DII Flows',
    signalClass: 'Noise — Ignore',
    sentimentScore: 0.12,
    impactType: 'fii_outflow',
    takeaway: 'Daily FII outflow headlines look scary on social media, but domestic SIP absorption and Debt goal protection make this non-actionable noise.',
    takeawayHinglish: 'FII selling headlines darawni lagti hain, par aapke Debt-protected goal par iska zero asar hai.',
  },
  {
    id: 'news_3',
    date: '27 Dec 2026 · 11:30 IST',
    source: 'RBI Press Release',
    headline: 'RBI MPC minutes signal calibrated 25–50 bps easing path over next 2 quarters as core CPI cools to 4.3%',
    headlineHinglish: 'RBI MPC minutes mein agle 2 quarters mein 25–50 bps rate cut ke sanket',
    category: 'RBI & Rates',
    signalClass: 'Tailwind',
    sentimentScore: 0.55,
    impactType: 'rbi_cut',
    takeaway: 'Existing short-duration Debt MF units see modest bond-price support; no urgent reallocation required.',
    takeawayHinglish: 'Existing Debt MF holders ko bond price support milta hai; koi churn karne ki zaroorat nahi.',
  },
  {
    id: 'news_4',
    date: '26 Dec 2026 · 18:10 IST',
    source: 'LiveMint',
    headline: 'Brent crude eases to $71/bbl; India fiscal deficit and transport inflation outlook improves',
    headlineHinglish: 'Crude oil $71 par aaya — India ke inflation outlook ke liye positive sanket',
    category: 'Macro & Crude',
    signalClass: 'Tailwind',
    sentimentScore: 0.48,
    impactType: 'crude_drop',
    takeaway: 'Lower energy costs reduce secondary inflation pressure on travel, logistics, and consumer durables.',
    takeawayHinglish: 'Sasta crude oil aam cheezon aur travel ki mehngai ko control mein rakhta hai.',
  },
  {
    id: 'news_5',
    date: '25 Dec 2026 · 09:45 IST',
    source: 'Economic Times',
    headline: 'SEBI flags surge in unregistered finfluencer "guaranteed 30% small-cap" Telegram/WhatsApp forwards',
    headlineHinglish: 'SEBI ki chetavni: WhatsApp/Telegram par "30% guaranteed small-cap" tips se savdhan rahein',
    category: 'Earnings',
    signalClass: 'Headwind',
    sentimentScore: -0.35,
    impactType: 'it_earnings',
    takeaway: 'Always run viral tips through a 10-year drawdown reality check — guaranteed high returns in 1–2 years do not exist.',
    takeawayHinglish: 'Kisi bhi viral tip par bharosa karne se pehle 10-saal ka drawdown check karein.',
  },
  {
    id: 'news_6',
    date: '24 Dec 2026 · 14:20 IST',
    source: 'Moneycontrol',
    headline: 'Central bank gold purchases keep Gold ETF inflows steady across Tier-2/Tier-3 Indian households',
    headlineHinglish: 'Gold ETF mein steady inflows — Tier-2/3 savers mein hedge demand majboot',
    category: 'Macro & Crude',
    signalClass: 'Noise — Ignore',
    sentimentScore: 0.25,
    impactType: 'gold_hedge',
    takeaway: 'Gold works as an optional 5% diversifier for 25–36m goals, but can swing ±10% inside a 6-month window.',
    takeawayHinglish: '25–36 mahine ke goal mein 5% gold hedge theek hai, par 6 mahine ke liye liquid debt hi best hai.',
  },
];

// Mutual Fund Category Risk X-Ray (Fixing backward-looking MF Prime star ratings)
export const MF_CATEGORY_XRAY: MfCategoryXray[] = [
  {
    category: 'Liquid / Overnight Debt MF',
    suitableHorizon: '0–12 Months',
    aumBloatRisk: 'Low',
    valuationPercentile: 42,
    durationCreditRisk: 'Ultra-Low (<91d maturity, Sovereign/T-Bill & AAA)',
    max1YHistoricalDrawdownPct: -0.2,
    overlapWarning: 'Zero equity overlap — ideal Goal Protection Lock vehicle.',
    suitabilityFor24m: 'Core Fit',
  },
  {
    category: 'Ultra-Short / Short-Duration Debt MF',
    suitableHorizon: '6–36 Months',
    aumBloatRisk: 'Low',
    valuationPercentile: 48,
    durationCreditRisk: 'Low-Moderate (1–3 yr Modified Duration; stick to AAA/PSU)',
    max1YHistoricalDrawdownPct: -1.8,
    overlapWarning: 'Avoid Credit-Risk Debt funds chasing +1.5% yield (IL&FS 2018 lesson).',
    suitabilityFor24m: 'Core Fit',
  },
  {
    category: 'NIFTY 50 Large-Cap Index MF',
    suitableHorizon: '19–36+ Months (Capped)',
    aumBloatRisk: 'Low',
    valuationPercentile: 66,
    durationCreditRisk: 'N/A (Equity market beta = 1.0)',
    max1YHistoricalDrawdownPct: -26.5,
    overlapWarning: 'Check cross-broker overlap if you already hold Nifty/Flexi-Cap in Zerodha.',
    suitabilityFor24m: 'Optional Capped Sleeve',
  },
  {
    category: 'Active Flexi-Cap / Mid-Cap MF',
    suitableHorizon: '5+ Years',
    aumBloatRisk: 'Moderate',
    valuationPercentile: 79,
    durationCreditRisk: 'High valuation & style-drift sensitivity',
    max1YHistoricalDrawdownPct: -32.4,
    overlapWarning: 'Top-5 Flexi-Cap funds share 55%–68% stock overlap + high AUM liquidity drag.',
    suitabilityFor24m: 'Avoid (<36m)',
  },
  {
    category: 'Small-Cap / Thematic NFOs',
    suitableHorizon: '7+ Years Only',
    aumBloatRisk: 'High',
    valuationPercentile: 89,
    durationCreditRisk: 'Severe liquidity & redemption stress in downturns',
    max1YHistoricalDrawdownPct: -41.2,
    overlapWarning: 'BLOCKED by Ruleset v2.4 for 6–36 month goals regardless of past 3Y star ratings.',
    suitabilityFor24m: 'Avoid (<36m)',
  },
];

// Copy-ready NSE MCP Server Config JSON (for Tab 6 Sandbox / Developer Drawer)
export const NSE_MCP_CONFIG_JSON = `{
  "deploymentNote": "Production uses Licensed Exchange & Market-Data Feeds (EOD FII/DII + Licensed OHLCV). Open-source MCP bridges below are configured for Sandbox / Developer Research with NSE-safe 350ms rate limiting.",
  "rateLimitPolicy": {
    "minIntervalMs": 350,
    "maxRequestsPerSecond": 2.8,
    "cacheTtlSeconds": {
      "eodFiiDii": 86400,
      "historicalOhlcv10y": 43200,
      "mfNavHistory": 21600
    }
  },
  "mcpServers": {
    "nsekit-mcp": {
      "repo": "Prasad1612/NseKit-MCP",
      "role": "FastMCP NSE equities, indices, Option Chain OI/IV/PCR, EOD Bhavcopy delivery % & FII/DII",
      "command": "uvx",
      "args": ["nsekit-mcp", "--throttle-ms", "350"]
    },
    "indian-stocks-mcp": {
      "repo": "vishalmdi/indian-stocks-mcp",
      "role": "5-to-10-year OHLCV backend verification gate (run_backtest, compare_strategies, drawdown)",
      "command": "npx",
      "args": ["-y", "indian-stocks-mcp"]
    },
    "indian-market-mcp": {
      "repo": "afthabvp/indian-market-mcp",
      "role": "Mutual Fund NAV history, rolling returns, candlestick detection & technical indicators",
      "command": "npx",
      "args": ["-y", "indian-market-mcp"]
    },
    "nse-mcp-deals": {
      "repo": "manitgupta/NSE-MCP",
      "role": "Session-managed NSE bulk/block deals, insider disclosures & short-selling flow metrics",
      "command": "python3",
      "args": ["-m", "nse_mcp.server", "--rate-limit-ms", "350"]
    },
    "cross-broker-readonly-agent": {
      "repo": "Sparker0i/indian-stock-mcp-agent",
      "role": "Privacy-first, user-authorized read-only cross-broker holdings (Groww, Zerodha, INDmoney, EPF)",
      "command": "npx",
      "args": ["-y", "indian-stock-mcp-agent", "--mode", "read-only"]
    }
  }
}`;
