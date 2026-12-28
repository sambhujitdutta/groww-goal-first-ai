import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Lock,
  Activity,
  ShieldAlert,
  BookOpen,
  AlertTriangle,
  History,
  Eye,
  Clock,
  Sparkles,
  TrendingUp,
  TrendingDown,
  BarChart2,
  Newspaper,
} from 'lucide-react';
import {
  DAILY_NEWS_FEED,
  DATA_SNAPSHOT_TIMESTAMP,
  LookbackRange,
  MarketSymbol,
  OHLC_SANDBOX,
  OhlcCandle,
  TEN_YEAR_NSE_REGIMES,
  TOP_NSE_STOCKS_RADAR,
} from '../data/nseSandboxData';
import { FeasibilityResult, GoalProfile, LanguageMode, formatINR } from '../engine/allocationEngine';
import {
  KillSwitchEvaluation,
  SignalStance,
  evaluateMarketSignalChecks,
} from '../engine/consensusEngine';
import { CapitalFlowPipeline } from './CapitalFlowPipeline';
import { StockComparatorExplainer } from './StockComparatorExplainer';

interface Layer3MarketLabProps {
  profile: GoalProfile;
  feasibility: FeasibilityResult;
  language: LanguageMode;
  killSwitchEval: KillSwitchEvaluation;
}

const INDEX_SYMBOLS: { id: MarketSymbol; label: string }[] = [
  { id: 'NIFTY50', label: 'NIFTY 50' },
  { id: 'NIFTYAUTO', label: 'NIFTY AUTO' },
  { id: 'NIFTYBANK', label: 'NIFTY BANK' },
  { id: 'CRISILDEBT', label: 'Short Debt (7%)' },
];

const RANGES: LookbackRange[] = ['1Y', '5Y', '10Y'];

interface CandleChartItem extends OhlcCandle {
  hlRange: [number, number];
}

const CandlestickShape = (props: any) => {
  const { x, y, width, height, payload, showOverlays } = props;
  if (!payload || typeof y !== 'number' || typeof height !== 'number') return null;
  const { open, high, low, close, institutionalEvent } = payload as OhlcCandle;
  const isUp = close >= open;
  const color = isUp ? '#00B386' : '#F43F5E';
  const span = Math.max(0.01, high - low);

  const openY = y + ((high - open) / span) * height;
  const closeY = y + ((high - close) / span) * height;
  const bodyTop = Math.min(openY, closeY);
  const bodyHeight = Math.max(2.5, Math.abs(closeY - openY));
  const cx = x + width / 2;
  const bodyWidth = Math.max(4, Math.min(14, width * 0.65));

  return (
    <g>
      <line x1={cx} y1={y} x2={cx} y2={y + height} stroke={color} strokeWidth={1.6} />
      <rect
        x={cx - bodyWidth / 2}
        y={bodyTop}
        width={bodyWidth}
        height={bodyHeight}
        fill={isUp ? '#00D09C' : '#F43F5E'}
        stroke={color}
        strokeWidth={1}
        rx={1.5}
      />
      {showOverlays && institutionalEvent && (
        <circle
          cx={cx}
          cy={Math.max(10, y - 9)}
          r={4.5}
          fill={
            institutionalEvent.type === 'ACCUMULATION'
              ? '#059669'
              : institutionalEvent.type === 'DISTRIBUTION'
                ? '#e11d48'
                : institutionalEvent.type === 'DELIVERY_SPIKE'
                  ? '#4f46e5'
                  : '#d97706'
          }
          stroke="#ffffff"
          strokeWidth={1.5}
        />
      )}
    </g>
  );
};

export const Layer3MarketLab: React.FC<Layer3MarketLabProps> = ({
  profile,
  feasibility,
  language,
  killSwitchEval,
}) => {
  const isHi = language === 'hinglish';
  const [symbol, setSymbol] = useState<MarketSymbol>('NIFTY50');
  const [range, setRange] = useState<LookbackRange>('10Y');
  const [showOverlays, setShowOverlays] = useState(true);
  const [showRegimeTable, setShowRegimeTable] = useState(false);
  const [stockFilter, setStockFilter] = useState<'ALL' | 'TOP_ACCUMULATION' | 'WEAKENING_OUTFLOW'>('ALL');

  const rawCandles = OHLC_SANDBOX[symbol][range];
  const chartData: CandleChartItem[] = rawCandles.map((c) => ({
    ...c,
    hlRange: [c.low, c.high],
  }));

  const minLow = Math.floor(Math.min(...rawCandles.map((c) => c.low)) * 0.96);
  const maxHigh = Math.ceil(Math.max(...rawCandles.map((c) => c.high)) * 1.04);

  const consensus = evaluateMarketSignalChecks(
    symbol,
    range,
    profile,
    feasibility,
    killSwitchEval
  );

  const stanceBadge = (stance: SignalStance) => {
    if (stance === 'Supportive') return 'bg-emerald-100 text-emerald-800';
    if (stance === 'Caution') return 'bg-amber-100 text-amber-800';
    return 'bg-slate-100 text-slate-700';
  };

  const filteredStocks =
    stockFilter === 'ALL'
      ? TOP_NSE_STOCKS_RADAR
      : TOP_NSE_STOCKS_RADAR.filter((s) => s.status === stockFilter);

  const eventMarkers = rawCandles.filter((c) => c.institutionalEvent);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* CLEAN LAYER 3 HARD BOUNDARY HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900 px-5 py-3.5 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-[#00D09C]">
            <Lock className="h-4 w-4" />
          </div>
          <div className="text-xs sm:text-[13px] text-slate-200">
            <strong className="text-white">Market &amp; Stocks Lab (Opt-In Trust Layer):</strong>{' '}
            Translates market noise into <strong className="text-[#00D09C]">Goal Impact</strong>.{' '}
            <span className="text-amber-300 font-semibold">
              Hard Rule: Can NEVER override your Goal Protection Lock.
            </span>
          </div>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-emerald-300">
          {profile.name}: {feasibility.protectedCorpusPct}% Safe
        </span>
      </div>

      {/* 1. VISUAL MONEY-FLOW PIPELINE SHOWCASE (Where Money Is Flowing Right Now!) */}
      <CapitalFlowPipeline
        profile={profile}
        feasibility={feasibility}
        language={language}
      />

      {/* 2. CLEAN 2-COLUMN WORKSPACE: LEFT = CANDLESTICKS & SENTIMENT | RIGHT = LIVE NEWS COLUMN */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN (8 cols): OHLC Candlestick Chart + Clean Sentiment Bar */}
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  {symbol} · {range} Candlestick Chart
                </h2>
                <p className="text-xs text-slate-500">
                  10-year NSE regime verification (click any stock below to switch chart)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex rounded-full bg-slate-100 p-0.5 text-xs">
                  {RANGES.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRange(r)}
                      className={`rounded-full px-3 py-1 font-bold transition ${
                        range === r ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowOverlays(!showOverlays)}
                  className={`flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold transition ${
                    showOverlays
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-800'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  Events {showOverlays ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            {/* Clean Quick Index Pills */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {INDEX_SYMBOLS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSymbol(s.id)}
                  className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                    symbol === s.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 18, right: 14, left: 2, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} />
                  <YAxis
                    domain={[minLow, maxHigh]}
                    tickFormatter={(v) => v.toLocaleString('en-IN')}
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    width={56}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || !payload.length) return null;
                      const c = payload[0].payload as OhlcCandle;
                      return (
                        <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-lg">
                          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-1.5 font-extrabold text-slate-900">
                            <span>{symbol} · {c.date}</span>
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                              {c.regimeTag}
                            </span>
                          </div>
                          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-[11px]">
                            <span className="text-slate-500">Open: {c.open.toLocaleString('en-IN')}</span>
                            <span className="text-slate-500">High: {c.high.toLocaleString('en-IN')}</span>
                            <span className="text-slate-500">Low: {c.low.toLocaleString('en-IN')}</span>
                            <span className={`font-bold ${c.close >= c.open ? 'text-emerald-600' : 'text-rose-600'}`}>
                              Close: {c.close.toLocaleString('en-IN')}
                            </span>
                            <span className="text-slate-600">Delivery: {c.deliveryPct}%</span>
                            <span className="text-slate-600">RSI(14): {c.rsi}</span>
                          </div>
                          {c.institutionalEvent && (
                            <div className="mt-2 rounded-lg bg-indigo-50 px-2 py-1 text-[10px] font-bold text-indigo-800">
                              ● {c.institutionalEvent.label}
                            </div>
                          )}
                        </div>
                      );
                    }}
                  />
                  <Bar
                    dataKey="hlRange"
                    shape={<CandlestickShape showOverlays={showOverlays} />}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="vwap"
                    stroke="#6366f1"
                    strokeWidth={1.3}
                    strokeDasharray="4 4"
                    dot={false}
                    name="VWAP Structure"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {showOverlays && eventMarkers.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-[11px]">
                <span className="font-bold text-slate-400">Events:</span>
                {eventMarkers.map((m) => (
                  <span
                    key={`${m.date}-${m.institutionalEvent?.label}`}
                    className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700"
                  >
                    {m.date}: {m.institutionalEvent?.label}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Clean Compact Sentiment & White-Box Lesson Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#00B386]" />
                  <h3 className="text-sm font-extrabold text-slate-900">NSE Sentiment Score</h3>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                    consensus.sentiment.band === 'BULLISH'
                      ? 'bg-emerald-100 text-emerald-800'
                      : consensus.sentiment.band === 'BEARISH'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {consensus.sentiment.band}
                </span>
              </div>

              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-3xl font-extrabold text-slate-900">
                  {consensus.sentiment.score}
                </span>
                <span className="text-xs font-semibold text-slate-400">/ 100 Weighted Score</span>
              </div>

              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-500 relative">
                <div
                  className="absolute top-0 bottom-0 w-1.5 bg-slate-950 ring-2 ring-white rounded-full"
                  style={{ left: `calc(${consensus.sentiment.score}% - 3px)` }}
                />
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="rounded-lg bg-slate-50 p-2">
                  <div className="text-slate-400">FII/DII</div>
                  <div className="font-mono font-bold text-slate-900">{consensus.sentiment.fiiDiiComponent}</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2">
                  <div className="text-slate-400">News</div>
                  <div className="font-mono font-bold text-slate-900">{consensus.sentiment.newsMacroComponent}</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2">
                  <div className="text-slate-400">Tech</div>
                  <div className="font-mono font-bold text-slate-900">{consensus.sentiment.technicalComponent}</div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  Simple &quot;Why&quot; + 30-Sec Lesson
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  {isHi ? consensus.whiteBoxWhyHinglish : consensus.whiteBoxWhy}
                </p>
              </div>
              <div className="mt-3 rounded-xl bg-white p-3 border border-blue-100 text-[11px] text-slate-600">
                <strong className="text-blue-900 flex items-center gap-1 mb-0.5">
                  <BookOpen className="h-3 w-3 text-blue-600" />
                  {consensus.microLessonTitle}
                </strong>
                {isHi ? consensus.microLessonHinglish : consensus.microLesson}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (4 cols): DEDICATED LIVE INDIAN MARKET NEWS COLUMN */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-4 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Newspaper className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Live India Market News</h3>
                <p className="text-[11px] text-slate-500">Filtered for {profile.name}&apos;s goal impact</p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
              EOD Feed
            </span>
          </div>

          <div className="mt-3 space-y-3 flex-1 overflow-y-auto max-h-[520px] pr-1">
            {DAILY_NEWS_FEED.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 hover:bg-white hover:border-slate-200 transition"
              >
                <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                  <span className="text-slate-500">{item.source}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${
                      item.signalClass === 'Tailwind'
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.signalClass === 'Headwind'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {item.signalClass}
                  </span>
                </div>
                <h4 className="mt-1.5 text-xs font-bold leading-snug text-slate-900">
                  {isHi ? item.headlineHinglish : item.headline}
                </h4>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                  {isHi ? item.takeawayHinglish : item.takeaway}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-3 border-t border-slate-100 pt-2.5 text-[10px] text-slate-400">
            Snapshot: {DATA_SNAPSHOT_TIMESTAMP}
          </div>
        </div>
      </div>

      {/* 3. TOP NSE STOCKS INSTITUTIONAL RADAR (CLEAN & CLICKABLE) */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <BarChart2 className="h-4 w-4 text-[#00B386]" />
              <h2 className="text-base font-extrabold text-slate-900">
                Top NSE Stocks Radar (Strongest vs. Weakening Today)
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Click any stock row with <strong>VIEW CHART</strong> to inspect its candles above. Educational EOD institutional view — not a Buy/Sell tip.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-full bg-slate-100 p-1 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setStockFilter('ALL')}
              className={`rounded-full px-3 py-1 transition ${
                stockFilter === 'ALL' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              All ({TOP_NSE_STOCKS_RADAR.length})
            </button>
            <button
              type="button"
              onClick={() => setStockFilter('TOP_ACCUMULATION')}
              className={`rounded-full px-3 py-1 transition ${
                stockFilter === 'TOP_ACCUMULATION' ? 'bg-emerald-600 text-white' : 'text-emerald-700'
              }`}
            >
              Top Leaders
            </button>
            <button
              type="button"
              onClick={() => setStockFilter('WEAKENING_OUTFLOW')}
              className={`rounded-full px-3 py-1 transition ${
                stockFilter === 'WEAKENING_OUTFLOW' ? 'bg-rose-600 text-white' : 'text-rose-700'
              }`}
            >
              Lagging
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-2 pr-3">NSE Stock</th>
                <th className="py-2 px-3 text-right">Price</th>
                <th className="py-2 px-3 text-right">1D / 1Y</th>
                <th className="py-2 px-3 text-right">Delivery %</th>
                <th className="py-2 px-3 text-center">Flow Status</th>
                <th className="py-2 pl-3">Goal Safety Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStocks.map((st) => {
                const isChartSelected = st.chartKey === symbol;
                return (
                  <tr
                    key={st.symbol}
                    onClick={() => st.chartKey && setSymbol(st.chartKey)}
                    className={`transition ${
                      st.chartKey ? 'cursor-pointer hover:bg-emerald-50/40' : ''
                    } ${isChartSelected ? 'bg-emerald-50/70' : ''}`}
                  >
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-slate-900">{st.symbol}</span>
                        {st.chartKey && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                              isChartSelected
                                ? 'bg-[#00D09C] text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {isChartSelected ? 'OPEN' : 'CHART'}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {st.name} · {st.sector}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                      {formatINR(st.ltp)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono">
                      <div
                        className={`inline-flex items-center gap-0.5 font-bold ${
                          st.dayChangePct >= 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {st.dayChangePct >= 0 ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {st.dayChangePct >= 0 ? '+' : ''}
                        {st.dayChangePct}%
                      </div>
                      <div
                        className={`text-[10px] ${
                          st.oneYearReturnPct >= 0 ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        1Y: {st.oneYearReturnPct >= 0 ? '+' : ''}
                        {st.oneYearReturnPct}%
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono">
                      <div className="font-bold text-slate-800">{st.deliveryPct}%</div>
                      <div className="text-[10px] text-slate-400">{st.volRatio}× vol</div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          st.status === 'TOP_ACCUMULATION'
                            ? 'bg-emerald-100 text-emerald-800'
                            : st.status === 'WEAKENING_OUTFLOW'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {st.status === 'TOP_ACCUMULATION'
                          ? 'TOP ACCUMULATION'
                          : st.status === 'WEAKENING_OUTFLOW'
                            ? 'OUTFLOW / WEAK'
                            : 'STEADY'}
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-[11px] text-slate-600 max-w-xs">
                      {st.whyNotIn24mGoal}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3.5. WHITE-BOX "WHY & HOW CHOSEN" + 2-TO-3 STOCK/FUND SEBI-SAFE COMPARATOR */}
      <StockComparatorExplainer
        activeChartSymbol={symbol}
        profile={profile}
        language={language}
        onSelectChartSymbol={(sym) => setSymbol(sym)}
      />

      {/* 4. SEBI-SAFE "5 MARKET SIGNAL CHECKS" PANEL */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              5 Market Signal Checks (Zero Fake Probability Votes)
            </h3>
            <p className="text-xs text-slate-500">
              4 independent checks + 1 separate non-voting Devil&apos;s Advocate Bear Rebuttal
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold text-slate-600">
            {consensus.sebiNotice}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {consensus.signalChecks.map((chk) => (
            <div key={chk.id} className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 font-mono text-[11px] font-bold text-white">
                      {chk.lensNumber}
                    </span>
                    <h4 className="text-xs font-extrabold text-slate-900">{chk.name}</h4>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${stanceBadge(chk.stance)}`}>
                      {chk.stance}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">{chk.confidencePct}%</span>
                  </div>
                </div>
                <div className="mt-1.5 flex items-center gap-2 text-[10px] text-slate-400">
                  <code>{chk.sourceRepo}</code>
                  <span className="flex items-center gap-0.5">
                    <Clock className="h-3 w-3" /> {chk.timestamp.split('·')[1]?.trim() ?? 'EOD'}
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                  {isHi ? chk.evidenceHinglish : chk.evidence}
                </p>
              </div>
              <div className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-900">
                {isHi ? chk.goalImpactHinglish : chk.goalImpact}
              </div>
            </div>
          ))}
        </div>

        {/* #5 Separate Non-Voting Devil's Advocate Bear Rebuttal */}
        <div className="rounded-2xl border-2 border-rose-200 bg-rose-50/60 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-rose-600" />
              <h4 className="text-sm font-extrabold text-rose-950">
                5 · {consensus.devilsAdvocate.title}
              </h4>
            </div>
            <span className="rounded-full bg-rose-600 px-3 py-0.5 text-[10px] font-extrabold text-white">
              {consensus.devilsAdvocate.nonVotingLabel}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-800 font-medium">
            {isHi ? consensus.devilsAdvocate.rebuttalHinglish : consensus.devilsAdvocate.rebuttal}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {consensus.devilsAdvocate.invalidationTriggers.map((trg) => (
              <span
                key={trg}
                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-rose-900 border border-rose-200"
              >
                <AlertTriangle className="h-3 w-3 text-rose-600" />
                {trg}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 5. COLLAPSIBLE 10-YEAR HISTORICAL REGIME TABLE */}
      <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => setShowRegimeTable(!showRegimeTable)}
          className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-slate-50/60 transition"
        >
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-indigo-600" />
            <span className="text-sm font-extrabold text-slate-900">
              10-Year Historical NSE Regime Verification Table (2016–2026)
            </span>
          </div>
          <span className="text-xs font-bold text-indigo-700">
            {showRegimeTable ? 'Hide' : 'Expand 7 Regimes'}
          </span>
        </button>

        {showRegimeTable && (
          <div className="border-t border-slate-100 p-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-2 pr-3">Period</th>
                  <th className="py-2 px-3">Shock Event</th>
                  <th className="py-2 px-3 text-right">NIFTY Drawdown</th>
                  <th className="py-2 px-3 text-center">Recovery</th>
                  <th className="py-2 px-3 text-right">Short Debt 1Y</th>
                  <th className="py-2 pl-3">Goal-First Takeaway</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {TEN_YEAR_NSE_REGIMES.map((r) => (
                  <tr key={r.period}>
                    <td className="py-2.5 pr-3 font-mono font-semibold whitespace-nowrap text-slate-600">{r.period}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{r.event}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-600">{r.niftyMaxDrawdownPct}%</td>
                    <td className="py-2.5 px-3 text-center font-mono text-slate-600">{r.recoveryMonths}m</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">+{r.shortDebt1YReturnPct}%</td>
                    <td className="py-2.5 pl-3 text-slate-600">{isHi ? r.goalLessonHinglish : r.goalLesson}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
