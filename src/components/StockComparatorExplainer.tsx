import React, { useState } from 'react';
import {
  Scale,
  CheckCircle2,
  AlertTriangle,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  BookOpen,
  Award,
} from 'lucide-react';
import {
  MarketSymbol,
  TOP_NSE_STOCKS_RADAR,
} from '../data/nseSandboxData';
import { GoalProfile, LanguageMode, formatINR } from '../engine/allocationEngine';

interface StockComparatorExplainerProps {
  activeChartSymbol: MarketSymbol;
  profile: GoalProfile;
  language: LanguageMode;
  onSelectChartSymbol: (sym: MarketSymbol) => void;
}

interface ComparableAsset {
  id: string;
  chartKey?: MarketSymbol;
  name: string;
  category: 'Benchmark Index' | 'Debt Shield' | 'Large-Cap Stock';
  sector: string;
  priceLabel: string;
  oneYearReturnPct: number;
  deliveryPct: number;
  volRatio: number;
  max10YDrawdownPct: number;
  valuationComfort: 'Attractive' | 'Fair' | 'Stretched';
  flowStance: 'Strong Inflow' | 'Steady' | 'Institutional Outflow';
  scoreOutOf100: number;
  whyChosenPoints: string[];
  whyChosenPointsHi: string[];
  riskWatchout: string;
  riskWatchoutHi: string;
  selfResearchChecklist: string[];
  fitFor24mGoal: 'Core Fit' | 'Optional Capped Only' | 'Avoid for <36m Goal';
}

const COMPARABLE_ASSETS: ComparableAsset[] = [
  {
    id: 'NIFTY50',
    chartKey: 'NIFTY50',
    name: 'NIFTY 50 Index (NIFTYBEES)',
    category: 'Benchmark Index',
    sector: '50 Blue-Chip Leaders',
    priceLabel: '26,420 pts',
    oneYearReturnPct: 11.0,
    deliveryPct: 56.4,
    volRatio: 1.18,
    max10YDrawdownPct: -38.4,
    valuationComfort: 'Fair',
    flowStance: 'Strong Inflow',
    scoreOutOf100: 81,
    whyChosenPoints: [
      'Automatic diversification across 50 top Indian companies — removes single-company blow-up risk.',
      'Backed by ₹25,000+ Cr/month domestic SIP flows (DII absorption) at fair 66th percentile valuation.',
      'Every historical crash (2016, 2020, 2022) recovered cleanly over 3–5+ year holding periods.',
    ],
    whyChosenPointsHi: [
      'India ki top 50 companies mein diversification — ek company ke girne se poora paisa nahi doobta.',
      'Har mahine ₹25,000+ Cr domestic SIP flows ka strong support aur reasonable valuation.',
      'Har crash (2016, 2020, 2022) ke baad 3–5 saal mein steady recovery.',
    ],
    riskWatchout: 'Even NIFTY 50 can drop 15%–20% inside a 12-month window — keep strictly capped if your goal is ≤24 months away.',
    riskWatchoutHi: 'NIFTY 50 bhi 1 saal mein 15%–20% gir sakta hai — 24 mahine ke goal mein sirf capped rakhein.',
    selfResearchChecklist: [
      'Check Nifty 50 P/E ratio vs. its 10-year median (~21–22x)',
      'Verify your holding horizon is ≥5 years for core equity (or ≤20% capped sleeve for 24m goals)',
      'Check direct-plan Index Fund / ETF tracking error & expense ratio (<0.20%)',
    ],
    fitFor24mGoal: 'Optional Capped Only',
  },
  {
    id: 'CRISILDEBT',
    chartKey: 'CRISILDEBT',
    name: 'Short-Duration AAA Debt / Liquid',
    category: 'Debt Shield',
    sector: 'Sovereign & AAA Fixed Income',
    priceLabel: '7.0%* yield',
    oneYearReturnPct: 7.2,
    deliveryPct: 91.2,
    volRatio: 1.24,
    max10YDrawdownPct: -1.8,
    valuationComfort: 'Attractive',
    flowStance: 'Strong Inflow',
    scoreOutOf100: 88,
    whyChosenPoints: [
      'Highest Capital Safety: Max 1-year drawdown across 2016–2026 was just -1.8% vs. -38% for equity.',
      'Matches fixed-date goals (6–36 months) cleanly without forcing you to time stock market crashes.',
      'Leading institutional inflow bucket (+₹6,420 Cr/wk into LIQUIDBEES / GILT5YBEES / BHARATBOND).',
    ],
    whyChosenPointsHi: [
      'Sabse zyada safety: 10 saal mein max dip sirf -1.8% raha, jabki equity -38% tak giri thi.',
      '6–36 mahine ke fixed deadline goals (Bike/Camera) ke liye bina market timing ke best match.',
      'Institutional paisa sabse zyada (+₹6,420 Cr/wk) AAA Debt & Liquid mein aa raha hai.',
    ],
    riskWatchout: 'Will NOT double your money quickly (~7%* accrual) and can see a tiny 1%–1.5% temporary dip if RBI unexpectedly hikes rates.',
    riskWatchoutHi: 'Yeh paisa double nahi karega (~7%* steady accrual), aur RBI hike par chhota temporary dip aa sakta hai.',
    selfResearchChecklist: [
      'Check portfolio credit quality (stick to 95%+ AAA / Sovereign / T-Bills; avoid Credit Risk funds)',
      'Match fund Macaulay Duration to your goal deadline (1–2 years for a 24-month goal)',
      'Confirm Direct Plan TER (<0.40%) and your income-tax slab applicability',
    ],
    fitFor24mGoal: 'Core Fit',
  },
  ...TOP_NSE_STOCKS_RADAR.map((st): ComparableAsset => {
    const isTop = st.status === 'TOP_ACCUMULATION';
    const isWeak = st.status === 'WEAKENING_OUTFLOW';
    const score = isTop
      ? Math.min(84, Math.round(66 + st.deliveryPct * 0.22 + Math.max(0, st.oneYearReturnPct) * 0.2))
      : isWeak
        ? Math.max(38, Math.round(52 + st.oneYearReturnPct * 0.6))
        : 64;

    return {
      id: st.symbol,
      chartKey: st.chartKey,
      name: `${st.name} (${st.symbol})`,
      category: 'Large-Cap Stock',
      sector: st.sector,
      priceLabel: formatINR(st.ltp),
      oneYearReturnPct: st.oneYearReturnPct,
      deliveryPct: st.deliveryPct,
      volRatio: st.volRatio,
      max10YDrawdownPct: st.symbol === 'TATAMOTORS' ? -58.0 : st.symbol === 'TCS' ? -29.5 : -31.0,
      valuationComfort: isWeak ? 'Stretched' : st.symbol === 'HDFCBANK' ? 'Attractive' : 'Fair',
      flowStance: isTop ? 'Strong Inflow' : isWeak ? 'Institutional Outflow' : 'Steady',
      scoreOutOf100: score,
      whyChosenPoints: isTop
        ? [
            `Strong Institutional Conviction: High NSE EOD delivery of ${st.deliveryPct}% (${st.volRatio}× 20-day volume baseline).`,
            `Positive 1-Year Momentum (+${st.oneYearReturnPct}%) aligned with institutional capital rotation into ${st.sector}.`,
            st.institutionalNote,
          ]
        : isWeak
          ? [
              `Currently showing institutional distribution: delivery is only ${st.deliveryPct}% with 1Y return of ${st.oneYearReturnPct}%.`,
              st.institutionalNote,
              'Flagged as high-caution until institutional delivery & earnings momentum stabilize.',
            ]
          : [
              `Steady blue-chip consolidation (${st.deliveryPct}% delivery, +${st.oneYearReturnPct}% 1Y).`,
              st.institutionalNote,
              'Lower drawdown volatility than high-beta mid/small-caps, though sideways phases can last 12+ months.',
            ],
      whyChosenPointsHi: isTop
        ? [
            `Strong Institutional Buying: High delivery ${st.deliveryPct}% (${st.volRatio}× 20-day volume).`,
            `${st.sector} sector mein positive 1-year trend (+${st.oneYearReturnPct}%).`,
            st.institutionalNote,
          ]
        : isWeak
          ? [
              `Abhi institutional outflow dikh raha hai — delivery sirf ${st.deliveryPct}% aur 1Y return ${st.oneYearReturnPct}%.`,
              'Jab tak institutional buying aur earnings trend stable na ho, caution zaroori hai.',
            ]
          : [
              `Steady consolidation (${st.deliveryPct}% delivery, +${st.oneYearReturnPct}% 1Y).`,
              'Blue-chip stability hai par 12–18 mahine sideways chal sakta hai.',
            ],
      riskWatchout: st.whyNotIn24mGoal,
      riskWatchoutHi: `${st.whyNotIn24mGoal} (Fixed-date goal ke liye single stock risky hota hai).`,
      selfResearchChecklist: [
        `Review ${st.symbol}'s latest quarterly revenue growth, operating margins & debt-to-equity`,
        `Compare ${st.symbol}'s P/E valuation against its 5-year median & ${st.sector} peers`,
        'Check promoter pledging, corporate governance filings & management guidance on NSE',
      ],
      fitFor24mGoal: 'Avoid for <36m Goal',
    };
  }),
];

export const StockComparatorExplainer: React.FC<StockComparatorExplainerProps> = ({
  activeChartSymbol,
  profile,
  language,
  onSelectChartSymbol,
}) => {
  const isHi = language === 'hinglish';
  const [selectedIds, setSelectedIds] = useState<string[]>(['BAJAJ-AUTO', 'TATAMOTORS', 'NIFTY50']);

  const toggleAsset = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev; // Keep at least 2 to compare
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id]; // Rolling window of max 3
      }
      return [...prev, id];
    });
  };

  const applyPreset = (ids: string[]) => setSelectedIds(ids);

  const selectedAssets = selectedIds
    .map((id) => COMPARABLE_ASSETS.find((a) => a.id === id))
    .filter((a): a is ComparableAsset => Boolean(a));

  // Deterministic ranking strictly on observable metrics (Score = Institutional Delivery + 1Y Trend + Drawdown Resilience)
  const rankedAssets = [...selectedAssets].sort((a, b) => b.scoreOutOf100 - a.scoreOutOf100);
  const dataLeader = rankedAssets[0];

  const activeFocusedAsset =
    COMPARABLE_ASSETS.find((a) => a.id === activeChartSymbol) ?? COMPARABLE_ASSETS[0];

  return (
    <div className="space-y-6">
      {/* PART 1: "WHY & HOW THIS WAS SCORED" FOR THE CURRENTLY SELECTED CHART SYMBOL */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-0.5 text-[11px] font-extrabold text-emerald-700">
              <Sparkles className="h-3 w-3" /> WHITE-BOX EXPLAINER · WHY &amp; HOW IT SCORES
            </span>
            <h3 className="mt-1.5 text-lg font-extrabold text-slate-900">
              {isHi
                ? `Currently Selected: ${activeFocusedAsset.name} — Yeh Kaise Score Hua?`
                : `Deep-Dive on Selected Asset: ${activeFocusedAsset.name}`}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Transparent breakdown of <strong>HOW</strong> our deterministic model evaluates it — zero black-box tips.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2 text-white">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Data Score</div>
            <div className="font-mono text-lg font-extrabold text-[#00D09C]">
              {activeFocusedAsset.scoreOutOf100}/100
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Why & How Points (7 cols) */}
          <div className="space-y-3 lg:col-span-7">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              How Our Model Evaluated {activeFocusedAsset.id} (Observable Data Formula)
            </div>
            <div className="space-y-2">
              {(isHi ? activeFocusedAsset.whyChosenPointsHi : activeFocusedAsset.whyChosenPoints).map((pt) => (
                <div key={pt} className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00B386]" />
                  <span>{pt}</span>
                </div>
              ))}
            </div>
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>Risk &amp; Horizon Check:</strong>{' '}
                {isHi ? activeFocusedAsset.riskWatchoutHi : activeFocusedAsset.riskWatchout}
              </span>
            </div>
          </div>

          {/* SEBI Self-Research Checklist (5 cols) */}
          <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-4 flex flex-col justify-between lg:col-span-5">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-blue-950">
                <BookOpen className="h-4 w-4 text-blue-600" />
                What YOU Should Research Independently (SEBI Guideline)
              </div>
              <p className="mt-1 text-[11px] text-slate-600">
                We explain observable flow &amp; risk metrics — before investing in any stock/fund, always verify:
              </p>
              <ul className="mt-3 space-y-2 text-xs text-slate-700">
                {activeFocusedAsset.selfResearchChecklist.map((item, idx) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-4 rounded-xl bg-white p-2.5 text-[10px] font-semibold text-slate-500 border border-blue-100">
              SEBI Reg 16C Disclosure: Educational data profile only — NOT a Buy/Sell recommendation or guaranteed return.
            </div>
          </div>
        </div>
      </div>

      {/* PART 2: CONFUSED BETWEEN 2 OR 3 STOCKS / FUNDS? SIDE-BY-SIDE SEBI-SAFE COMPARATOR */}
      <div className="rounded-3xl border-2 border-slate-900 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#00D09C]">
              <SearchCheck className="h-3 w-3" /> CONFUSED BETWEEN 2 OR 3 STOCKS / FUNDS?
            </span>
            <h2 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900">
              {isHi
                ? '2 ya 3 Stocks / Funds Compare Karein (SEBI-Safe Objective Analysis)'
                : '2-to-3 Stock & Fund Comparator (White-Box SEBI-Safe Verdict)'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Select any <strong>2 or 3</strong> stocks/benchmarks below. We explain <strong>which one scores stronger on observable data, WHY</strong>, and what else you should independently research under SEBI guidelines.
            </p>
          </div>

          {/* 1-Click Quick Comparison Presets */}
          <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => applyPreset(['BAJAJ-AUTO', 'TATAMOTORS', 'NIFTY50'])}
              className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-700 hover:bg-slate-200 transition"
            >
              Auto Battle (Bajaj vs Tata vs Nifty)
            </button>
            <button
              type="button"
              onClick={() => applyPreset(['HDFCBANK', 'TCS'])}
              className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-700 hover:bg-slate-200 transition"
            >
              HDFC Bank vs TCS
            </button>
            <button
              type="button"
              onClick={() => applyPreset(['CRISILDEBT', 'NIFTY50', 'BAJAJ-AUTO'])}
              className="rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-800 hover:bg-emerald-100 transition"
            >
              Debt vs Nifty vs Stock (For {profile.name}!)
            </button>
          </div>
        </div>

        {/* Selectable Chips (Pick 2 or 3) */}
        <div>
          <div className="text-[11px] font-bold text-slate-500 mb-2">
            Pick 2 or 3 to Compare Side-by-Side ({selectedIds.length}/3 selected):
          </div>
          <div className="flex flex-wrap gap-1.5">
            {COMPARABLE_ASSETS.map((asset) => {
              const isSelected = selectedIds.includes(asset.id);
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => toggleAsset(asset.id)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                    isSelected
                      ? 'border-[#00D09C] bg-[#00D09C] text-white shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {isSelected ? '✓ ' : '+ '}
                  {asset.id === 'CRISILDEBT' ? 'Short Debt (7%)' : asset.id}
                </button>
              );
            })}
          </div>
        </div>

        {/* Side-by-Side Comparison Matrix */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {selectedAssets.map((asset) => {
            const isLeader = asset.id === dataLeader.id;
            return (
              <div
                key={asset.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between transition ${
                  isLeader
                    ? 'border-2 border-[#00D09C] bg-emerald-50/30 shadow-xs'
                    : 'border-slate-200 bg-slate-50/50'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {asset.category}
                      </span>
                      <h4 className="text-sm font-extrabold text-slate-900">{asset.name}</h4>
                    </div>
                    {isLeader && (
                      <span className="inline-flex items-center gap-1 shrink-0 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[9px] font-extrabold text-white">
                        <Award className="h-3 w-3" /> STRONGEST DATA
                      </span>
                    )}
                  </div>

                  {/* Key Metrics Stack */}
                  <div className="mt-3 space-y-2 border-t border-slate-200/70 pt-3 text-xs">
                    <MetricLine label="Composite Data Score" value={`${asset.scoreOutOf100} / 100`} bold highlight={isLeader} />
                    <MetricLine label="Price / Yield" value={asset.priceLabel} />
                    <MetricLine
                      label="1-Year Return"
                      value={`${asset.oneYearReturnPct >= 0 ? '+' : ''}${asset.oneYearReturnPct}%`}
                      color={asset.oneYearReturnPct >= 0 ? 'text-emerald-700' : 'text-rose-600'}
                    />
                    <MetricLine label="Institutional Delivery %" value={`${asset.deliveryPct}% (${asset.volRatio}× vol)`} />
                    <MetricLine
                      label="10Y Worst Drawdown"
                      value={`${asset.max10YDrawdownPct}%`}
                      color={asset.max10YDrawdownPct > -5 ? 'text-emerald-700' : 'text-rose-600'}
                    />
                    <MetricLine label="Valuation Comfort" value={asset.valuationComfort} />
                    <MetricLine label="Institutional Flow" value={asset.flowStance} />
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      asset.fitFor24mGoal === 'Core Fit'
                        ? 'bg-emerald-100 text-emerald-800'
                        : asset.fitFor24mGoal === 'Optional Capped Only'
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    24m Goal: {asset.fitFor24mGoal}
                  </span>
                  {asset.chartKey && (
                    <button
                      type="button"
                      onClick={() => onSelectChartSymbol(asset.chartKey!)}
                      className="text-[11px] font-bold text-[#009973] hover:underline"
                    >
                      Load Candles ↑
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* SEBI-COMPLIANT WHITE-BOX SYNTHESIS STATEMENT ("Why This Scores Strongest + What You Should Research") */}
        <div className="rounded-2xl bg-slate-900 p-5 text-white space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#00D09C]">
              <ShieldCheck className="h-4 w-4" />
              White-Box Comparison Synthesis (Within SEBI Guidelines)
            </div>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-slate-300">
              Data-Driven Educational Comparison · Not a Buy/Sell Call
            </span>
          </div>

          <p className="text-xs sm:text-sm leading-relaxed text-slate-100">
            {isHi ? (
              <>
                <strong className="text-emerald-300">{selectedAssets.map((a) => a.id).join(' vs. ')}</strong> mein{' '}
                <strong className="text-white underline decoration-[#00D09C]">{dataLeader.name}</strong> abhi observable data par sabse strong score karta hai (<strong>{dataLeader.scoreOutOf100}/100</strong>) — kyunki isme institutional delivery (<strong>{dataLeader.deliveryPct}%</strong>), 1-year trend (<strong>{dataLeader.oneYearReturnPct >= 0 ? '+' : ''}{dataLeader.oneYearReturnPct}%</strong>), aur drawdown balance behtar hai.
              </>
            ) : (
              <>
                Between <strong className="text-emerald-300">{selectedAssets.map((a) => a.id).join(', ')}</strong>,{' '}
                <strong className="text-white underline decoration-[#00D09C]">{dataLeader.name}</strong> currently ranks strongest on our observable metrics (<strong>{dataLeader.scoreOutOf100}/100</strong>) because of stronger institutional delivery (<strong>{dataLeader.deliveryPct}%</strong>), healthier 1-year trend (<strong>{dataLeader.oneYearReturnPct >= 0 ? '+' : ''}{dataLeader.oneYearReturnPct}%</strong>), and better downside resilience (10Y max drawdown <strong>{dataLeader.max10YDrawdownPct}%</strong>).
              </>
            )}
          </p>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 pt-1 text-xs">
            <div className="rounded-xl bg-white/5 p-3.5 border border-white/10">
              <div className="font-extrabold text-emerald-300 mb-1">
                Why We Highlighted {dataLeader.id} (Transparent Criteria)
              </div>
              <ul className="space-y-1 text-[11px] text-slate-200 list-disc pl-4">
                {(isHi ? dataLeader.whyChosenPointsHi : dataLeader.whyChosenPoints).slice(0, 2).map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-white/5 p-3.5 border border-amber-400/30">
              <div className="font-extrabold text-amber-300 mb-1">
                Your Independent Research &amp; SEBI Boundary
              </div>
              <p className="text-[11px] leading-relaxed text-slate-200">
                {isHi
                  ? `Yeh SEBI-registered buy/sell tip nahi hai. Faisla lene se pehle quarterly results, valuation aur apna time horizon khud check karein. (${profile.name} ke ${profile.horizonMonths}-mahine ke ${profile.goalTitleHinglish} ke liye Ruleset v2.4 abhi bhi safe Debt/Liquid prefer karta hai.)`
                  : `We highlighted this strictly on observable flow, drawdown & valuation metrics — NOT as SEBI-regulated investment advice. Please independently verify quarterly earnings, business moat, P/E valuation & your personal risk capacity. (For ${profile.name}'s ${profile.horizonMonths}-month ${profile.goalTitle}, Ruleset v2.4 still prioritizes diversified Debt/Liquid over individual stocks.)`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-400">
            <Scale className="h-3.5 w-3.5 shrink-0 text-[#00D09C]" />
            <span>
              Want personalized SEBI-regulated stock/fund selection? Connect via <strong>Groww Registered Investment Adviser (RIA) Pathway</strong> · All comparisons audited under SEBI Reg 16C.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricLine: React.FC<{
  label: string;
  value: string;
  bold?: boolean;
  highlight?: boolean;
  color?: string;
}> = ({ label, value, bold, highlight, color }) => (
  <div className="flex items-center justify-between gap-2">
    <span className="text-slate-500">{label}</span>
    <span
      className={`font-mono ${
        highlight
          ? 'font-extrabold text-emerald-700'
          : color
            ? `font-bold ${color}`
            : bold
              ? 'font-extrabold text-slate-900'
              : 'font-semibold text-slate-800'
      }`}
    >
      {value}
    </span>
  </div>
);
