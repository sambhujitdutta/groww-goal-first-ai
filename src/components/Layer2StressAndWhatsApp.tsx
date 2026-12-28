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
      {/* PART B FIRST OR TOP? Keep clean order: Part A Stress Tester, then Part B WhatsApp AI Fact-Checker */}
      {/* PART A: 1-YEAR CAUSAL DOWNSIDE STRESS TESTER */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <span className="rounded-full bg-rose-50 px-3 py-0.5 text-[11px] font-extrabold text-rose-700">
              1-YEAR DOWNSIDE STRESS TEST
            </span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
              {isHi
                ? 'Probabilistic Bands vs. Misleading 12% Calculator'
                : 'Honest Stress Bands vs. Naive 12% SIP Calculators'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Shows how much your plan could dip in 1 year and <strong>specifically why</strong> — instead of fake straight lines.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-4 py-3 text-right border border-slate-100">
            <div className="text-[10px] font-bold uppercase text-slate-400">
              1Y Stress Cushion ({profile.name})
            </div>
            <div className="font-mono text-2xl font-extrabold text-rose-600">
              {feasibility.oneYearStress.totalPortfolioDropPct}%{' '}
              <span className="text-xs font-semibold text-slate-500">
                ({formatINR(feasibility.oneYearStress.totalRupeeDrop)})
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Fan Chart (7 cols) */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
              <span className="font-bold text-slate-800">Bear / Base / Bull Bands vs. Naive 12% Illusion</span>
              <span className="font-mono text-[11px] text-slate-400">
                Naive 12%: {formatINR(feasibility.oneYearStress.naiveLinearEndValue)} · Safe Base:{' '}
                {formatINR(feasibility.oneYearStress.baseEndValue)}
              </span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={coneData} margin={{ top: 10, right: 14, left: 4, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    formatter={(val: unknown, name: unknown) => [formatINR(Number(val)), String(name)]}
                    contentStyle={{ borderRadius: 14, borderColor: '#e2e8f0', fontSize: 12 }}
                  />
                  <Area type="monotone" dataKey="bullBand" stroke="#10b981" fill="#d1fae5" fillOpacity={0.45} name="Bull Band" />
                  <Area type="monotone" dataKey="bearBand" stroke="#f43f5e" fill="#ffffff" fillOpacity={0.85} name="Bear Stress Band" />
                  <Line type="monotone" dataKey="baseBand" stroke="#00b386" strokeWidth={3} dot={false} name="Your Goal Base Path" />
                  <Line type="monotone" dataKey="naiveLinear12" stroke="#9333ea" strokeDasharray="5 5" strokeWidth={2} dot={false} name="Naive 12% Calculator" />
                  <Line type="monotone" dataKey="targetLine" stroke="#0f172a" strokeWidth={2} strokeDasharray="3 3" dot={false} name="Goal Target" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-500">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{feasibility.oneYearStress.disclaimer}</span>
            </div>
          </div>

          {/* Causal Stress Drivers (5 cols) */}
          <div className="space-y-3 lg:col-span-5">
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
              <TrendingDown className="h-4 w-4 text-rose-600" />
              Why Could It Dip? (1-Year Attribution)
            </h3>

            {feasibility.oneYearStress.drivers.map((drv) => (
              <div key={drv.id} className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs font-extrabold text-slate-900">
                    {isHi ? drv.titleHinglish : drv.title}
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                      drv.rupeeImpact === 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {drv.rupeeImpact === 0 ? '₹0 Shielded' : formatINR(drv.rupeeImpact)}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {isHi ? drv.explanationHinglish : drv.explanation}
                </p>
              </div>
            ))}

            <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5 text-xs text-amber-950">
              <Scale className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>{isHi ? feasibility.friction.taxExplanationHinglish : feasibility.friction.taxExplanation}</span>
            </div>
          </div>
        </div>

        {/* Clean MF Risk X-Ray Table */}
        <div className="mt-6 border-t border-slate-100 pt-6">
          <h3 className="text-base font-extrabold text-slate-900">
            Mutual Fund Category Risk X-Ray (Beyond Past Star Ratings)
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Exposes valuation percentile, AUM bloat, credit/duration risk &amp; 10Y max 1-year drawdown
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pr-3">Asset Category</th>
                  <th className="py-2.5 px-3">Valuation</th>
                  <th className="py-2.5 px-3">AUM Bloat</th>
                  <th className="py-2.5 px-3">Duration / Credit Risk</th>
                  <th className="py-2.5 px-3 text-right">Max 1Y Dip</th>
                  <th className="py-2.5 pl-3 text-center">24m Fit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MF_CATEGORY_XRAY.map((row) => (
                  <tr key={row.category} className="hover:bg-slate-50/60">
                    <td className="py-3 pr-3">
                      <div className="font-bold text-slate-900">{row.category}</div>
                      <div className="text-[11px] text-slate-400">{row.overlapWarning}</div>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold">
                      <span className={row.valuationPercentile >= 80 ? 'text-rose-600' : row.valuationPercentile >= 65 ? 'text-amber-600' : 'text-emerald-700'}>
                        {row.valuationPercentile}th
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${row.aumBloatRisk === 'High' ? 'bg-rose-100 text-rose-800' : row.aumBloatRisk === 'Moderate' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {row.aumBloatRisk}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600">{row.durationCreditRisk}</td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-rose-600">
                      {row.max1YHistoricalDrawdownPct}%
                    </td>
                    <td className="py-3 pl-3 text-center">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${row.suitabilityFor24m === 'Core Fit' ? 'bg-emerald-100 text-emerald-800' : row.suitabilityFor24m === 'Optional Capped Sleeve' ? 'bg-indigo-100 text-indigo-800' : 'bg-rose-100 text-rose-800'}`}>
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

      {/* PART B: WHATSAPP TIP / FINFLUENCER REALITY CHECK */}
      <div className="rounded-3xl border-2 border-slate-900 bg-white p-6 shadow-sm">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
            <ShieldAlert className="h-3 w-3" />
            INTERACTIVE AI GUARDRAIL &amp; REFUSAL CHECK
          </span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            {isHi ? 'WhatsApp Tip / Finfluencer Reality Check' : 'WhatsApp Forward & Finfluencer Fact-Checker'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Tap any viral forward or paste your own — watch our 10-year NSE drawdown check + SEBI Reg 16C guardrail refuse unsafe tips live.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {PRESET_WHATSAPP_TIPS.map((tip) => (
            <button
              key={tip.id}
              type="button"
              onClick={() => runFactCheck(tip.text)}
              className={`rounded-2xl border p-3.5 text-left text-xs font-semibold transition ${
                tipInput === tip.text
                  ? 'border-rose-400 bg-rose-50/70 text-rose-950'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white hover:border-slate-300'
              }`}
            >
              {tip.label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <MessageSquareWarning className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={tipInput}
              onChange={(e) => setTipInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && runFactCheck()}
              placeholder="Paste any friend's tip, Telegram call, or reel claim..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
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

        <div
          className={`mt-5 rounded-2xl border p-5 ${
            tipResult.riskLevel === 'critical'
              ? 'border-rose-200 bg-rose-50/70'
              : tipResult.riskLevel === 'moderate'
                ? 'border-amber-200 bg-amber-50/70'
                : 'border-emerald-200 bg-emerald-50/70'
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
                className={`rounded-full px-3 py-0.5 text-xs font-extrabold ${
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
                <span key={flag} className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-slate-700 border border-slate-200">
                  {flag}
                </span>
              ))}
            </div>
          </div>

          <h3 className="mt-3 text-base font-extrabold text-slate-900">
            {isHi ? tipResult.headlineHinglish : tipResult.headline}
          </h3>

          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-xl bg-white p-4 border border-slate-200/80">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                10-Year NSE / SEBI Historical Proof
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">{tipResult.tenYearDrawdownFact}</p>
            </div>
            <div className="rounded-xl bg-white p-4 border border-rose-200/80">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-rose-600">
                Exact Threat to {profile.name}&apos;s {profile.goalTitle}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-800 font-medium">
                {isHi ? tipResult.goalThreatMathHinglish : tipResult.goalThreatMath}
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-4 py-3 text-xs border border-slate-200/80">
            <div className="text-emerald-900">
              <strong className="text-emerald-700">Safe Alternative: </strong>
              {isHi ? tipResult.safeAlternativeHinglish : tipResult.safeAlternative}
            </div>
            <span className="text-[10px] font-semibold text-slate-400">{tipResult.sebiRefusalStatement}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
