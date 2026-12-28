import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import {
  TrendingDown,
  TrendingUp,
  Flame,
  Landmark,
  Briefcase,
  PauseCircle,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  Lock,
} from 'lucide-react';
import {
  CompoundingMode,
  FrictionMode,
  GoalProfile,
  LanguageMode,
  RbiRateDirection,
  ScenarioId,
  evaluateScenario,
  formatINR,
} from '../engine/allocationEngine';
import { KillSwitchEvaluation } from '../engine/consensusEngine';
import { ConsentProposal } from '../types';

interface Layer2ScenarioSimulatorProps {
  profile: GoalProfile;
  language: LanguageMode;
  compoundingMode: CompoundingMode;
  frictionMode: FrictionMode;
  killSwitchEval: KillSwitchEvaluation;
  onRequestConsent: (proposal: ConsentProposal) => void;
}

const SCENARIO_META: {
  id: ScenarioId;
  label: string;
  sub: string;
  tag: string;
  icon: React.ReactNode;
  accent: string;
}[] = [
  {
    id: 'm18_dip',
    label: 'M18 Market Dip',
    sub: 'Equity falls -15% near deadline',
    tag: 'Dip Playbook',
    icon: <TrendingDown className="h-4 w-4 text-rose-600" />,
    accent: 'border-rose-200 bg-rose-50/50',
  },
  {
    id: 'm12_rally',
    label: 'M12 Market Rally',
    sub: 'Equity surges +25%, close to target',
    tag: 'Anti-Greed Lock',
    icon: <TrendingUp className="h-4 w-4 text-emerald-600" />,
    accent: 'border-emerald-200 bg-emerald-50/50',
  },
  {
    id: 'y1_inflation',
    label: 'Y1 Bike Inflation',
    sub: 'Price jumps 10% → ₹1,38,600',
    tag: 'Price Drift',
    icon: <Flame className="h-4 w-4 text-orange-600" />,
    accent: 'border-orange-200 bg-orange-50/50',
  },
  {
    id: 'm6_rbi_cut',
    label: 'M6 RBI Rate Move',
    sub: 'Repo cut -50 bps (or +50 bps hike)',
    tag: 'Hold Steady',
    icon: <Landmark className="h-4 w-4 text-blue-600" />,
    accent: 'border-blue-200 bg-blue-50/50',
  },
  {
    id: 'm12_raise',
    label: 'M12 +20% Raise',
    sub: 'Salary jumps to ₹42k/mo',
    tag: 'Zero-Risk Fix',
    icon: <Briefcase className="h-4 w-4 text-teal-600" />,
    accent: 'border-teal-200 bg-teal-50/50',
  },
  {
    id: 'm12_job_loss',
    label: 'M12 2m Job Gap',
    sub: 'M13 & M14 missed SIPs',
    tag: 'Safe-Pause',
    icon: <PauseCircle className="h-4 w-4 text-amber-600" />,
    accent: 'border-amber-200 bg-amber-50/50',
  },
];

export const Layer2ScenarioSimulator: React.FC<Layer2ScenarioSimulatorProps> = ({
  profile,
  language,
  compoundingMode,
  frictionMode,
  killSwitchEval,
  onRequestConsent,
}) => {
  const [selectedId, setSelectedId] = useState<ScenarioId>('m18_dip');
  const [rbiDirection, setRbiDirection] = useState<RbiRateDirection>('cut_50bps');
  const isHi = language === 'hinglish';

  const result = evaluateScenario(
    selectedId,
    profile,
    compoundingMode,
    frictionMode,
    rbiDirection
  );

  const handleLaunchConsent = () => {
    onRequestConsent({
      id: `scenario_${result.id}_${Date.now()}`,
      sourceTab: `Layer 2 · Tab 3 (${result.shortTitle})`,
      title: result.recommendedActionTitle,
      titleHinglish: result.recommendedActionTitleHinglish,
      badge: result.badge,
      beforeSplit: result.beforeSplit,
      afterSplit: result.afterSplit,
      beforeProjected: result.afterProjectedNoAction,
      afterProjected: result.afterProjectedWithPlan,
      targetCost: result.afterTarget,
      whySummary: result.whySummary,
      whySummaryHinglish: result.whySummaryHinglish,
      whatIfDoNothing: result.whatIfDoNothing,
      whatIfDoNothingHinglish: result.whatIfDoNothingHinglish,
      devilsAdvocate: result.devilsAdvocate,
      devilsAdvocateHinglish: result.devilsAdvocateHinglish,
      microLessonTitle: result.microLessonTitle,
      microLesson: result.microLesson,
      microLessonHinglish: result.microLessonHinglish,
      replayedDipPlaybook: result.replayedDipPlaybook,
      options: result.userOptions,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#00D09C]/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
              ALL 6 PMx &quot;MOMENTS THAT MATTER&quot; SIMULATORS
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Running live on <strong>{profile.name}</strong> ({profile.goalTitle})
            </span>
          </div>
          <h2 className="mt-1 text-xl font-extrabold text-slate-900">
            {isHi
              ? 'Real-World Shock Simulator — Dekhein Plan Kaise Respond Karta Hai'
              : 'Simulate Real-World Market, Macro & Income Shocks'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Click any scenario below to recalculate exact rupee impact, compare &quot;Do Nothing&quot; vs. Proposed Plan, and launch the{' '}
            <strong>Mandatory Human-in-the-Loop Consent Modal</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLaunchConsent}
          className="flex items-center gap-2 rounded-xl bg-[#00D09C] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#00b88a] transition"
        >
          <ShieldCheck className="h-4 w-4" />
          {isHi ? 'Approval Modal Kholen' : 'Review & Approve Plan Change'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* 6 Clickable Scenario Cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {SCENARIO_META.map((sc) => {
          const isSelected = sc.id === selectedId;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => setSelectedId(sc.id)}
              className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition ${
                isSelected
                  ? 'border-[#00D09C] bg-white shadow-md ring-2 ring-[#00D09C]/25 -translate-y-0.5'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-lg border ${sc.accent}`}>
                    {sc.icon}
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-600">
                    {sc.tag}
                  </span>
                </div>
                <div className="mt-2.5 text-xs font-extrabold text-slate-900">{sc.label}</div>
                <div className="mt-0.5 text-[11px] leading-snug text-slate-500">{sc.sub}</div>
              </div>
              {isSelected && (
                <div className="mt-2 text-[10px] font-extrabold text-[#00B386]">
                  ● SIMULATING LIVE
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Scenario Contextual News/Macro Banner */}
      <div className="rounded-2xl border border-slate-200 bg-slate-900 px-5 py-3.5 text-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-extrabold text-emerald-300 ring-1 ring-emerald-400/30">
              MONTH {result.monthOccurred} TRIGGER · {result.badge}
            </span>
            <span className="font-semibold text-slate-100">{result.macroHeadline}</span>
          </div>

          {/* Optional +50 bps Rate Hike Toggle exclusively on RBI Scenario */}
          {selectedId === 'm6_rbi_cut' && (
            <div className="flex items-center gap-1 rounded-lg bg-white/10 p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setRbiDirection('cut_50bps')}
                className={`rounded-md px-2.5 py-1 font-bold transition ${
                  rbiDirection === 'cut_50bps' ? 'bg-[#00D09C] text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                -50 bps Cut (PMx)
              </button>
              <button
                type="button"
                onClick={() => setRbiDirection('hike_50bps')}
                className={`rounded-md px-2.5 py-1 font-bold transition ${
                  rbiDirection === 'hike_50bps' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                +50 bps Hike Test
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Split: Chart + Rupee Impact (7 cols) vs Explanation & Action Card (5 cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Chart & Numbers */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  {isHi ? result.titleHinglish : result.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {isHi ? result.shockSummaryHinglish : result.shockSummary}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 px-3.5 py-2 text-right ring-1 ring-slate-200">
                <div className="text-[10px] font-bold uppercase text-slate-500">Exact Rupee Impact</div>
                <div
                  className={`font-mono text-lg font-extrabold ${
                    result.rupeeImpact >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {result.rupeeImpact >= 0 ? '+' : ''}
                  {formatINR(result.rupeeImpact)}
                </div>
              </div>
            </div>

            {result.comparisonCallout && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-900 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{result.comparisonCallout}</span>
              </div>
            )}

            {/* Pre-Committed Dip Playbook Replay on M18 Dip */}
            {result.replayedDipPlaybook && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-indigo-50 px-3.5 py-2.5 text-xs font-semibold text-indigo-900 ring-1 ring-indigo-200">
                <Lock className="h-4 w-4 shrink-0 text-indigo-600" />
                <span>
                  <strong>Dip Playbook Replayed From Layer 1:</strong> {result.replayedDipPlaybook}
                </span>
              </div>
            )}

            {/* Before vs After Projection Chart */}
            <div className="mt-5 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={result.chartSeries} margin={{ top: 10, right: 16, left: 6, bottom: 0 }}>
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
                  <ReferenceLine
                    x={`M${result.monthOccurred}`}
                    stroke="#f43f5e"
                    strokeDasharray="4 4"
                    label={{ value: `Shock M${result.monthOccurred}`, fill: '#e11d48', fontSize: 10, fontWeight: 700 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="targetLine"
                    stroke="#0f172a"
                    strokeDasharray="6 4"
                    strokeWidth={2}
                    dot={false}
                    name="Inflation-Adjusted Target"
                  />
                  <Line
                    type="monotone"
                    dataKey="noActionLine"
                    stroke="#f43f5e"
                    strokeWidth={2.2}
                    dot={{ r: 3 }}
                    name="If You Do Nothing"
                  />
                  <Line
                    type="monotone"
                    dataKey="proposedLine"
                    stroke="#00b386"
                    strokeWidth={3}
                    dot={{ r: 3.5 }}
                    name="With Proposed Action"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* 3 Quick Outcome Metrics */}
            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl bg-slate-50 p-2.5 ring-1 ring-slate-200/80">
                <div className="text-[10px] font-bold uppercase text-slate-500">Target After Shock</div>
                <div className="mt-0.5 font-mono text-sm font-extrabold text-slate-900">
                  {formatINR(result.afterTarget)}
                </div>
              </div>
              <div className="rounded-xl bg-rose-50/70 p-2.5 ring-1 ring-rose-200/80">
                <div className="text-[10px] font-bold uppercase text-rose-700">If You Do Nothing</div>
                <div className="mt-0.5 font-mono text-sm font-extrabold text-rose-800">
                  {formatINR(result.afterProjectedNoAction)}
                </div>
              </div>
              <div className="rounded-xl bg-emerald-50/70 p-2.5 ring-1 ring-emerald-200/80">
                <div className="text-[10px] font-bold uppercase text-emerald-700">Proposed Plan</div>
                <div className="mt-0.5 font-mono text-sm font-extrabold text-emerald-800">
                  {formatINR(result.afterProjectedWithPlan)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: White-Box Reasoning + Do Nothing + Bear Rebuttal + Approval CTA */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                Recommended Response (Human-in-the-Loop)
              </div>
              <h3 className="mt-1 text-base font-extrabold text-slate-900">
                {killSwitchEval.fallbackActive
                  ? 'HOLD STEADY — Kill-Switch Fallback Active'
                  : isHi
                    ? result.recommendedActionTitleHinglish
                    : result.recommendedActionTitle}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                {isHi ? result.whySummaryHinglish : result.whySummary}
              </p>
            </div>

            {/* Allocation Shift Mini Comparison */}
            <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/80">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Proposed Asset-Class Shift
              </div>
              <div className="mt-2 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="font-semibold text-slate-500">Before</div>
                  <div className="mt-0.5 font-mono text-[11px] font-bold text-slate-800">
                    Liq {result.beforeSplit.savings}% · Debt {result.beforeSplit.debt}% · Eq {result.beforeSplit.equity}%
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-emerald-700">Proposed After</div>
                  <div className="mt-0.5 font-mono text-[11px] font-bold text-emerald-800">
                    Liq {result.afterSplit.savings}% · Debt {result.afterSplit.debt}% · Eq {result.afterSplit.equity}%
                  </div>
                </div>
              </div>
            </div>

            {/* What Happens If I Do Nothing */}
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[11px] font-extrabold text-slate-800">
                What happens if I do nothing?
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {isHi ? result.whatIfDoNothingHinglish : result.whatIfDoNothing}
              </p>
            </div>

            {/* Mandatory Devil's Advocate Bear Rebuttal */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                Devil&apos;s Advocate / Trade-Off Check
              </div>
              <p className="mt-1 text-xs leading-relaxed text-amber-950">
                {isHi ? result.devilsAdvocateHinglish : result.devilsAdvocate}
              </p>
            </div>

            {/* 30-Sec Micro Lesson */}
            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-blue-900">
                <BookOpen className="h-3.5 w-3.5 text-blue-600" />
                {result.microLessonTitle}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-blue-950">
                {isHi ? result.microLessonHinglish : result.microLesson}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLaunchConsent}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-slate-800 transition"
            >
              <ShieldCheck className="h-4 w-4 text-[#00D09C]" />
              {isHi
                ? 'Approval Modal Kholen & Decision Log Karein'
                : 'Open Consent Approval Modal (Approve / Adjust / Hold)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
