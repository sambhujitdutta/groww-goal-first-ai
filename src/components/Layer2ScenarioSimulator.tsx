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
  icon: React.ReactNode;
  iconBg: string;
}[] = [
  {
    id: 'm18_dip',
    label: 'M18 Market Dip',
    sub: 'Equity -15%',
    icon: <TrendingDown className="h-4 w-4 text-rose-600" />,
    iconBg: 'bg-rose-50',
  },
  {
    id: 'm12_rally',
    label: 'M12 Rally',
    sub: 'Equity +25%',
    icon: <TrendingUp className="h-4 w-4 text-emerald-600" />,
    iconBg: 'bg-emerald-50',
  },
  {
    id: 'y1_inflation',
    label: 'Y1 Price Shock',
    sub: 'Inflation 10%',
    icon: <Flame className="h-4 w-4 text-orange-600" />,
    iconBg: 'bg-orange-50',
  },
  {
    id: 'm6_rbi_cut',
    label: 'M6 RBI Move',
    sub: 'Repo ±50 bps',
    icon: <Landmark className="h-4 w-4 text-blue-600" />,
    iconBg: 'bg-blue-50',
  },
  {
    id: 'm12_raise',
    label: 'M12 Raise',
    sub: 'Salary +20%',
    icon: <Briefcase className="h-4 w-4 text-teal-600" />,
    iconBg: 'bg-teal-50',
  },
  {
    id: 'm12_job_loss',
    label: 'M12 Job Gap',
    sub: '2m Safe-Pause',
    icon: <PauseCircle className="h-4 w-4 text-amber-600" />,
    iconBg: 'bg-amber-50',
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
      sourceTab: `Plan & Shocks (${result.shortTitle})`,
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
      {/* Clean Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div>
          <span className="rounded-full bg-emerald-50 px-3 py-0.5 text-[11px] font-extrabold text-emerald-700">
            6 REAL-WORLD SHOCK SIMULATORS · {profile.name.toUpperCase()}
          </span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            {isHi
              ? 'Real-World Shocks Test Karein — AI Kaise Respond Karta Hai?'
              : 'Test Any Real-World Shock & Review AI Guidance'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Pick a shock below to see the exact rupee impact and approve or hold steady in the Consent Modal.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLaunchConsent}
          className="flex items-center gap-2 rounded-full bg-[#00D09C] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#00b88a] transition"
        >
          <ShieldCheck className="h-4 w-4" />
          Review &amp; Approve Plan Change
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Sleek 6-Scenario Selector Pills */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {SCENARIO_META.map((sc) => {
          const isSelected = sc.id === selectedId;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => setSelectedId(sc.id)}
              className={`rounded-2xl border p-3.5 text-left transition ${
                isSelected
                  ? 'border-[#00D09C] bg-white shadow-md ring-2 ring-[#00D09C]/20'
                  : 'border-slate-200/80 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${sc.iconBg}`}>
                  {sc.icon}
                </span>
                {isSelected && <span className="h-2.5 w-2.5 rounded-full bg-[#00D09C]" />}
              </div>
              <div className="mt-2.5 text-xs font-extrabold text-slate-900">{sc.label}</div>
              <div className="mt-0.5 text-[11px] font-medium text-slate-500">{sc.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Active Event Headline Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900 px-5 py-3.5 text-white">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-emerald-300">
            MONTH {result.monthOccurred} · {result.badge}
          </span>
          <span className="font-medium text-slate-100">{result.macroHeadline}</span>
        </div>

        {selectedId === 'm6_rbi_cut' && (
          <div className="flex items-center gap-1 rounded-full bg-white/10 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setRbiDirection('cut_50bps')}
              className={`rounded-full px-3 py-1 font-bold transition ${
                rbiDirection === 'cut_50bps' ? 'bg-[#00D09C] text-slate-950' : 'text-slate-300'
              }`}
            >
              -50 bps Cut
            </button>
            <button
              type="button"
              onClick={() => setRbiDirection('hike_50bps')}
              className={`rounded-full px-3 py-1 font-bold transition ${
                rbiDirection === 'hike_50bps' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
              }`}
            >
              +50 bps Hike
            </button>
          </div>
        )}
      </div>

      {/* Clean 2-Column Workspace: Left = Chart & Numbers | Right = Calm AI Decision Brief */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Chart & 3 KPIs (7 cols) */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="max-w-lg">
              <h3 className="text-lg font-extrabold text-slate-900">
                {isHi ? result.titleHinglish : result.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {isHi ? result.shockSummaryHinglish : result.shockSummary}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 px-4 py-2.5 text-right border border-slate-100">
              <div className="text-[10px] font-bold uppercase text-slate-400">Net Rupee Impact</div>
              <div
                className={`font-mono text-xl font-extrabold ${
                  result.rupeeImpact >= 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {result.rupeeImpact >= 0 ? '+' : ''}
                {formatINR(result.rupeeImpact)}
              </div>
            </div>
          </div>

          {result.comparisonCallout && (
            <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{result.comparisonCallout}</span>
            </div>
          )}

          {result.replayedDipPlaybook && (
            <div className="flex items-center gap-2 rounded-2xl bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-900">
              <Lock className="h-4 w-4 shrink-0 text-indigo-600" />
              <span>
                <strong>Dip Playbook Replayed:</strong> {result.replayedDipPlaybook}
              </span>
            </div>
          )}

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={result.chartSeries} margin={{ top: 10, right: 16, left: 6, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  formatter={(val: unknown, name: unknown) => [formatINR(Number(val)), String(name)]}
                  contentStyle={{ borderRadius: 14, borderColor: '#e2e8f0', fontSize: 12 }}
                />
                <ReferenceLine
                  x={`M${result.monthOccurred}`}
                  stroke="#f43f5e"
                  strokeDasharray="4 4"
                  label={{ value: `Shock M${result.monthOccurred}`, fill: '#e11d48', fontSize: 10, fontWeight: 700 }}
                />
                <Line type="monotone" dataKey="targetLine" stroke="#0f172a" strokeDasharray="6 4" strokeWidth={2} dot={false} name="Goal Target" />
                <Line type="monotone" dataKey="noActionLine" stroke="#f43f5e" strokeWidth={2.2} dot={{ r: 3 }} name="If You Do Nothing" />
                <Line type="monotone" dataKey="proposedLine" stroke="#00b386" strokeWidth={3} dot={{ r: 3.5 }} name="With Proposed Plan" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center pt-1">
            <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">
              <div className="text-[10px] font-bold uppercase text-slate-400">Target</div>
              <div className="mt-0.5 font-mono text-sm font-extrabold text-slate-900">{formatINR(result.afterTarget)}</div>
            </div>
            <div className="rounded-2xl bg-rose-50/70 p-3 border border-rose-100">
              <div className="text-[10px] font-bold uppercase text-rose-700">Do Nothing</div>
              <div className="mt-0.5 font-mono text-sm font-extrabold text-rose-700">{formatINR(result.afterProjectedNoAction)}</div>
            </div>
            <div className="rounded-2xl bg-emerald-50/70 p-3 border border-emerald-100">
              <div className="text-[10px] font-bold uppercase text-emerald-700">Proposed Plan</div>
              <div className="mt-0.5 font-mono text-sm font-extrabold text-emerald-700">{formatINR(result.afterProjectedWithPlan)}</div>
            </div>
          </div>
        </div>

        {/* Right: Calm Structured AI Decision Brief (5 cols) */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#009973]">
                AI-Assisted Decision Brief
              </div>
              <h3 className="mt-1 text-base font-extrabold text-slate-900">
                {killSwitchEval.fallbackActive
                  ? 'HOLD STEADY — Kill-Switch Fallback Active'
                  : isHi
                    ? result.recommendedActionTitleHinglish
                    : result.recommendedActionTitle}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {isHi ? result.whySummaryHinglish : result.whySummary}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-100 grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-[10px] font-bold uppercase text-slate-400">Before</div>
                <div className="mt-0.5 font-mono text-[11px] font-bold text-slate-700">
                  Liq {result.beforeSplit.savings}% · Debt {result.beforeSplit.debt}% · Eq {result.beforeSplit.equity}%
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase text-emerald-700">Proposed After</div>
                <div className="mt-0.5 font-mono text-[11px] font-bold text-emerald-800">
                  Liq {result.afterSplit.savings}% · Debt {result.afterSplit.debt}% · Eq {result.afterSplit.equity}%
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 p-3.5 text-xs">
              <div className="font-extrabold text-slate-800">What happens if I do nothing?</div>
              <p className="mt-1 leading-relaxed text-slate-600">
                {isHi ? result.whatIfDoNothingHinglish : result.whatIfDoNothing}
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-extrabold text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                Devil&apos;s Advocate Trade-Off
              </div>
              <p className="mt-1 leading-relaxed text-amber-950">
                {isHi ? result.devilsAdvocateHinglish : result.devilsAdvocate}
              </p>
            </div>

            <div className="rounded-2xl bg-blue-50/60 p-3.5 text-xs border border-blue-100">
              <div className="flex items-center gap-1.5 font-extrabold text-blue-900">
                <BookOpen className="h-3.5 w-3.5 text-blue-600" />
                {result.microLessonTitle}
              </div>
              <p className="mt-1 leading-relaxed text-blue-950">
                {isHi ? result.microLessonHinglish : result.microLesson}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLaunchConsent}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3.5 text-sm font-bold text-white hover:bg-slate-800 transition"
          >
            <ShieldCheck className="h-4 w-4 text-[#00D09C]" />
            Open Consent Approval Modal
          </button>
        </div>
      </div>
    </div>
  );
};
