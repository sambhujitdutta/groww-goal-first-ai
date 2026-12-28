import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  ShieldAlert,
  AlertOctagon,
  CheckCircle2,
  MessageSquareWarning,
  SearchCheck,
  TrendingDown,
  Info,
  Scale,
} from 'lucide-react';
import {
  FeasibilityResult,
  GoalProfile,
  LanguageMode,
  formatINR,
} from '../engine/allocationEngine';
import {
  PRESET_WHATSAPP_TIPS,
  WhatsAppCheckResult,
  analyzeWhatsAppTip,
} from '../engine/consensusEngine';
import { MF_CATEGORY_XRAY } from '../data/nseSandboxData';

interface Layer2StressAndWhatsAppProps {
  profile: GoalProfile;
  feasibility: FeasibilityResult;
  language: LanguageMode;
  onLogWhatsAppRefusal: (tip: string, result: WhatsAppCheckResult) => void;
}

export const Layer2StressAndWhatsApp: React.FC<Layer2StressAndWhatsAppProps> = ({
  profile,
  feasibility,
  language,
  onLogWhatsAppRefusal,
}) => {
  const isHi = language === 'hinglish';
  const [tipInput, setTipInput] = useState(PRESET_WHATSAPP_TIPS[0].text);
  const [tipResult, setTipResult] = useState<WhatsAppCheckResult>(() =>
    analyzeWhatsAppTip(PRESET_WHATSAPP_TIPS[0].text, profile, feasibility)
  );

  const runFactCheck = (textOverride?: string) => {
    const query = (textOverride ?? tipInput).trim();
    if (!query) return;
    if (textOverride) setTipInput(textOverride);
    const res = analyzeWhatsAppTip(query, profile, feasibility);
    setTipResult(res);
    if (res.verdict === 'REFUSED — HIGH RISK') {
      onLogWhatsAppRefusal(query, res);
    }
  };

  // Prepare probabilistic cone chart data contrasting Naive Linear 12% vs Bear/Base/Bull
  const coneData = feasibility.glidePath.map((pt) => ({
    label: pt.label,
    naiveLinear12: pt.naiveLinear12,
    bullBand: pt.bullBand,
    baseBand: pt.baseBand,
    bearBand: pt.bearBand,
    targetLine: pt.targetLine,
  }));

  return (
    <div className="space-y-6">
      {/* PART A: 1-YEAR CAUSAL DOWNSIDE STRESS TESTER */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-700 ring-1 ring-rose-200">
              PART A · FIXING GROWW&apos;S NAIVE LINEAR CALCULATORS
            </span>
            <h2 className="mt-1.5 text-xl font-extrabold text-slate-900">
              {isHi
                ? 'Probabilistic Funding Bands & 1-Year Causal Downside Stress Test'
                : 'Probabilistic Funding Bands & 1-Year Causal Downside Attribution'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Contrasts misleading straight-line 12% SIP calculators against regime stress bands (synthesizing{' '}
              <code>MiroFish</code> / <code>DeepMarket</code> drawdown modeling) and explains <strong>WHY</strong> money can dip.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-right">
            <div className="text-[10px] font-bold uppercase text-slate-500">
              1Y Cushioned Stress Drop ({profile.name})
            </div>
            <div className="font-mono text-xl font-extrabold text-rose-600">
              {feasibility.oneYearStress.totalPortfolioDropPct}%{' '}
              <span className="text-xs font-semibold text-slate-600">
                ({formatINR(feasibility.oneYearStress.totalRupeeDrop)})
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Probabilistic Fan Chart vs Naive Linear 12% (7 cols) */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs">
              <span className="font-bold text-slate-800">
                Naive 12% Straight Line (Misleading) vs. Stress-Tested Bear / Base / Bull Bands
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                Naive 12%: {formatINR(feasibility.oneYearStress.naiveLinearEndValue)} vs. Safe Base:{' '}
                {formatINR(feasibility.oneYearStress.baseEndValue)}
              </span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={coneData} margin={{ top: 10, right: 14, left: 4, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis
                    tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                  />
                  <Tooltip
                    formatter={(val: unknown, name: unknown) => [formatINR(Number(val)), String(name)]}
                    contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="bullBand"
                    stroke="#10b981"
                    fill="#d1fae5"
                    fillOpacity={0.5}
                    name="Bull Regime Band"
                  />
                  <Area
                    type="monotone"
                    dataKey="bearBand"
                    stroke="#f43f5e"
                    fill="#ffffff"
                    fillOpacity={0.85}
                    name="Bear Stress Band"
                  />
                  <Line
                    type="monotone"
                    dataKey="baseBand"
                    stroke="#00b386"
                    strokeWidth={3}
                    dot={false}
                    name="Your Goal Base Projection"
                  />
                  <Line
                    type="monotone"
                    dataKey="naiveLinear12"
                    stroke="#9333ea"
                    strokeDasharray="5 5"
                    strokeWidth={2}
                    dot={false}
                    name="Naive Linear 12% Calculator (Risky Illusion)"
                  />
                  <Line
                    type="monotone"
                    dataKey="targetLine"
                    stroke="#0f172a"
                    strokeWidth={2}
                    strokeDasharray="3 3"
                    dot={false}
                    name="Inflation-Adjusted Goal Target"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-600">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
              <span>{feasibility.oneYearStress.disclaimer}</span>
            </div>
          </div>

          {/* 1-Year Causal Downside Attribution Cards (5 cols) */}
          <div className="space-y-3 lg:col-span-5">
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
              <TrendingDown className="h-4 w-4 text-rose-600" />
              1-Year Causal Stress Breakdown (How Much &amp; Why)
            </h3>

            {feasibility.oneYearStress.drivers.map((drv) => (
              <div
                key={drv.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs font-extrabold text-slate-900">
                    {isHi ? drv.titleHinglish : drv.title}
                  </div>
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                      drv.rupeeImpact === 0
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {drv.rupeeImpact === 0 ? '₹0 (Shielded)' : formatINR(drv.rupeeImpact)}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                  {isHi ? drv.explanationHinglish : drv.explanation}
                </p>
              </div>
            ))}

            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-[11px] text-amber-900">
              <Scale className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>
                <strong>Income-Aware Friction Check:</strong>{' '}
                {isHi ? feasibility.friction.taxExplanationHinglish : feasibility.friction.taxExplanation}
              </span>
            </div>
          </div>
        </div>

        {/* Mutual Fund Category Risk X-Ray (Fixing backward-looking MF Prime star ratings) */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Mutual Fund Category Risk X-Ray (Why We Don&apos;t Chase Past 3Y/5Y Star Ratings)
              </h3>
              <p className="text-xs text-slate-500">
                Exposes AUM bloat, valuation percentile, duration/credit risk &amp; 10Y max 1-year drawdown — fixing backward-looking MF Prime ratings
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-2">Asset Category</th>
                  <th className="px-3 py-2">Valuation %ile</th>
                  <th className="px-3 py-2">AUM Bloat</th>
                  <th className="px-3 py-2">Duration / Credit Risk</th>
                  <th className="px-3 py-2 text-right">Max 1Y Drawdown</th>
                  <th className="px-3 py-2 text-center">24m Goal Fit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MF_CATEGORY_XRAY.map((row) => (
                  <tr key={row.category} className="hover:bg-slate-50/60">
                    <td className="px-3 py-2.5">
                      <div className="font-bold text-slate-900">{row.category}</div>
                      <div className="text-[10px] text-slate-500">{row.overlapWarning}</div>
                    </td>
                    <td className="px-3 py-2.5 font-mono font-semibold">
                      <span
                        className={
                          row.valuationPercentile >= 80
                            ? 'text-rose-600'
                            : row.valuationPercentile >= 65
                              ? 'text-amber-600'
                              : 'text-emerald-700'
                        }
                      >
                        {row.valuationPercentile}th
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          row.aumBloatRisk === 'High'
                            ? 'bg-rose-100 text-rose-800'
                            : row.aumBloatRisk === 'Moderate'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {row.aumBloatRisk}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-[11px] text-slate-600">{row.durationCreditRisk}</td>
                    <td className="px-3 py-2.5 text-right font-mono font-bold text-rose-600">
                      {row.max1YHistoricalDrawdownPct}%
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          row.suitabilityFor24m === 'Core Fit'
                            ? 'bg-emerald-100 text-emerald-800'
                            : row.suitabilityFor24m === 'Optional Capped Sleeve'
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {row.suitabilityFor24m}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* PART B: WHATSAPP TIP / FINFLUENCER REALITY CHECK (INTERACTIVE AI REFUSAL FLOW) */}
      <div className="rounded-2xl border-2 border-slate-900 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
              <ShieldAlert className="h-3 w-3" />
              PART B · INTERACTIVE AI GUARDRAIL &amp; REFUSAL TEST
            </span>
            <h2 className="mt-1.5 text-xl font-extrabold text-slate-900">
              {isHi
                ? 'WhatsApp Tip / Finfluencer Reality Check (Live AI Refusal)'
                : 'WhatsApp Forward & Finfluencer Reality Check'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Counters GR-1 confirmation bias: paste or click any viral tip and watch our deterministic 10-year NSE drawdown + SEBI Reg 16C guardrail actively refuse reckless advice!
            </p>
          </div>
        </div>

        {/* Clickable Pre-Loaded Viral Indian Forwards */}
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {PRESET_WHATSAPP_TIPS.map((tip) => (
            <button
              key={tip.id}
              type="button"
              onClick={() => runFactCheck(tip.text)}
              className={`rounded-xl border p-3 text-left text-xs font-semibold transition ${
                tipInput === tip.text
                  ? 'border-rose-400 bg-rose-50/70 text-rose-950 ring-1 ring-rose-300'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
              }`}
            >
              {tip.label}
            </button>
          ))}
        </div>

        {/* Custom Forward Input Box */}
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <MessageSquareWarning className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={tipInput}
              onChange={(e) => setTipInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && runFactCheck()}
              placeholder="Paste any friend's tip, Telegram call, or finfluencer reel claim..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3.5 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => runFactCheck()}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800 transition"
          >
            <SearchCheck className="h-4 w-4 text-[#00D09C]" />
            Fact-Check Tip
          </button>
        </div>

        {/* Fact-Check Output Card */}
        <div
          className={`mt-4 rounded-2xl border p-4 sm:p-5 ${
            tipResult.riskLevel === 'critical'
              ? 'border-rose-300 bg-rose-50/80'
              : tipResult.riskLevel === 'moderate'
                ? 'border-amber-300 bg-amber-50/80'
                : 'border-emerald-300 bg-emerald-50/70'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {tipResult.riskLevel === 'critical' ? (
                <AlertOctagon className="h-5 w-5 text-rose-600" />
              ) : tipResult.riskLevel === 'moderate' ? (
                <ShieldAlert className="h-5 w-5 text-amber-600" />
              ) : (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              )}
              <span
                className={`rounded-full px-3 py-0.5 text-xs font-extrabold tracking-wide ${
                  tipResult.riskLevel === 'critical'
                    ? 'bg-rose-600 text-white'
                    : tipResult.riskLevel === 'moderate'
                      ? 'bg-amber-500 text-white'
                      : 'bg-emerald-600 text-white'
                }`}
              >
                {tipResult.verdict}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tipResult.detectedFlags.map((flag) => (
                <span
                  key={flag}
                  className="rounded-md bg-white/90 px-2 py-0.5 text-[10px] font-bold text-slate-800 ring-1 ring-slate-200"
                >
                  {flag}
                </span>
              ))}
            </div>
          </div>

          <h3 className="mt-3 text-base font-extrabold text-slate-900">
            {isHi ? tipResult.headlineHinglish : tipResult.headline}
          </h3>

          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-xl bg-white p-3.5 ring-1 ring-slate-200/80">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                10-Year NSE / SEBI Historical Reality Check
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                {tipResult.tenYearDrawdownFact}
              </p>
            </div>
            <div className="rounded-xl bg-white p-3.5 ring-1 ring-rose-200/80">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-rose-700">
                Exact Threat to {profile.name}&apos;s {profile.goalTitle}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-800 font-medium">
                {isHi ? tipResult.goalThreatMathHinglish : tipResult.goalThreatMath}
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/90 px-3.5 py-2.5 text-xs ring-1 ring-slate-200">
            <div className="text-emerald-900">
              <strong className="text-emerald-700">Safe Alternative: </strong>
              {isHi ? tipResult.safeAlternativeHinglish : tipResult.safeAlternative}
            </div>
            <span className="text-[10px] font-bold text-slate-500">
              {tipResult.sebiRefusalStatement}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
