import React, { useState } from 'react';
import {
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Lock,
  Sparkles,
  Mic,
  Send,
  HeartHandshake,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';
import {
  CompoundingMode,
  DipPlaybookOption,
  FeasibilityResult,
  FrictionMode,
  GoalProfile,
  LanguageMode,
  formatINR,
  parseNaturalLanguageGoal,
} from '../engine/allocationEngine';
import { ActiveTab, ConsentProposal } from '../types';

interface Layer1GoalHomeProps {
  profile: GoalProfile;
  feasibility: FeasibilityResult;
  language: LanguageMode;
  compoundingMode: CompoundingMode;
  frictionMode: FrictionMode;
  showCustomGoalBar: boolean;
  onUpdateProfile: (patch: Partial<GoalProfile>) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onRequestConsent: (proposal: ConsentProposal) => void;
  onResetPersona: () => void;
}

// STRICT LAW #3: ZERO candlesticks, ZERO FII/DII jargon, ZERO trading clutter on Layer 1!
// Calm, spacious, Groww-grade 5-second beginner clarity.
export const Layer1GoalHome: React.FC<Layer1GoalHomeProps> = ({
  profile,
  feasibility,
  language,
  compoundingMode,
  frictionMode,
  showCustomGoalBar,
  onUpdateProfile,
  onNavigateTab,
  onRequestConsent,
  onResetPersona,
}) => {
  const isHi = language === 'hinglish';
  const [showPlaybook, setShowPlaybook] = useState(false);
  const [showMythProof, setShowMythProof] = useState(false);
  const [nlPrompt, setNlPrompt] = useState('');
  const [nlFeedback, setNlFeedback] = useState<string | null>(null);
  const [voiceActive, setVoiceActive] = useState(false);

  const fundedPct = Math.round(feasibility.activeFundingRatio * 1000) / 10;
  const savedPct = Math.min(100, Math.round((profile.currentSavings / feasibility.targetCost) * 100));

  const statusMeta = {
    ON_TRACK: {
      pill: 'bg-emerald-100 text-emerald-800',
      label: isHi ? 'ON TRACK · SAFE PLAN' : 'ON TRACK · 100% SAFE',
      icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" />,
      headline: isHi
        ? `Aapka ${profile.goalTitleHinglish} safe plan se ${feasibility.targetDateLabel} tak poora ho jayega.`
        : `You are on track to reach ${formatINR(feasibility.targetCost)} by ${feasibility.targetDateLabel} without risky bets.`,
    },
    AT_RISK: {
      pill: 'bg-amber-100 text-amber-800',
      label: isHi ? `AT RISK · ${formatINR(feasibility.activeShortfall)} SHORT` : `ALMOST THERE · ${formatINR(feasibility.activeShortfall)} SHORT`,
      icon: <AlertCircle className="h-5 w-5 text-amber-600" />,
      headline: isHi
        ? `Aap target ke bahut paas hain — sirf ${formatINR(feasibility.activeShortfall)} ka chhota gap bacha hai.`
        : `Almost funded — just ${formatINR(feasibility.activeShortfall)} short on the safe track. Nudge 1 slider on the right.`,
    },
    UNDERFUNDED: {
      pill: 'bg-rose-100 text-rose-800',
      label: `UNDERFUNDED BY ${formatINR(feasibility.activeShortfall)}`,
      icon: <AlertCircle className="h-5 w-5 text-rose-600" />,
      headline: isHi
        ? `Seedhi baat: ${formatINR(feasibility.effectiveMonthlySip)}/mo se Safe Debt (7%) mein ${formatINR(feasibility.debtShortfall)} kam padenge. Risky stock ke bajay right side ka slider adjust karein.`
        : `Honest check first: At ${formatINR(feasibility.effectiveMonthlySip)}/mo in 7% Debt, you fall ${formatINR(feasibility.debtShortfall)} short of ${formatINR(feasibility.targetCost)}. Fix it safely with 1 slider — no stock gambling.`,
    },
  }[feasibility.status];

  const handleParseNl = (inputText?: string) => {
    const query = (inputText ?? nlPrompt).trim();
    if (!query) return;
    const { parsed, extractedSummary } = parseNaturalLanguageGoal(query);
    onUpdateProfile(parsed);
    setNlFeedback(extractedSummary);
  };

  const handleSimulatedVoice = () => {
    setVoiceActive(true);
    const sampleVoice =
      language === 'hinglish'
        ? 'Mujhe 18 mahine mein ₹1.5 lakh ka laptop aur trip plan karna hai, salary ₹45k'
        : 'I want to save ₹1.5 lakh for a laptop and trip in 18 months, salary ₹45k';
    setNlPrompt(sampleVoice);
    setTimeout(() => {
      setVoiceActive(false);
      handleParseNl(sampleVoice);
    }, 550);
  };

  const handleTriggerSafeFixConsent = () => {
    const targetSip = feasibility.threeLevers.bufferedMonthlySip;
    onRequestConsent({
      id: `safe_fix_${Date.now()}`,
      sourceTab: 'Layer 1 · 3-Lever Gap Solver',
      title: `Close ${formatINR(feasibility.debtShortfall)} Shortfall Safely (0% Equity Risk)`,
      titleHinglish: `${formatINR(feasibility.debtShortfall)} Gap Bina Equity Risk ke Band Karein`,
      badge: 'SAFE GAP SOLVER',
      beforeSplit: feasibility.activePlanSplit,
      afterSplit: { savings: 15, debt: 85, equity: 0, gold: 0 },
      beforeProjected: feasibility.debtOnlyCorpus,
      afterProjected: Math.max(feasibility.targetCost + 1800, feasibility.targetCost),
      targetCost: feasibility.targetCost,
      whySummary: `Instead of chasing an unsafe ${(feasibility.requiredAnnualReturnAtCurrentSip * 100).toFixed(1)}% return over ${profile.horizonMonths} months, stepping up your monthly SIP from ${formatINR(profile.monthlySip)} to ${formatINR(targetSip)} reaches ${formatINR(feasibility.targetCost)} safely in Debt/Liquid.`,
      whySummaryHinglish: `${profile.horizonMonths} mahine mein ${(feasibility.requiredAnnualReturnAtCurrentSip * 100).toFixed(1)}% return risky hai. SIP ko ${formatINR(profile.monthlySip)} se ${formatINR(targetSip)} karne se goal bina tension ke poora hoga.`,
      whatIfDoNothing: `Keeping ${formatINR(profile.monthlySip)}/mo in 7% Debt leaves you ${formatINR(feasibility.debtShortfall)} short by ${feasibility.targetDateLabel}.`,
      whatIfDoNothingHinglish: `${formatINR(profile.monthlySip)}/mo par rehne se ${feasibility.targetDateLabel} tak ${formatINR(feasibility.debtShortfall)} kam pad jayenge.`,
      devilsAdvocate: `Budget Trade-Off: ${formatINR(targetSip)}/mo is ${((targetSip / profile.monthlyIncome) * 100).toFixed(1)}% of your ${formatINR(profile.monthlyIncome)} salary. If cashflow feels tight, extending by ${feasibility.threeLevers.extraMonthsNeeded} months is an equally safe choice.`,
      devilsAdvocateHinglish: `Budget Check: ${formatINR(targetSip)}/mo aapki salary ka ${((targetSip / profile.monthlyIncome) * 100).toFixed(1)}% hoga. Tight lage toh ${feasibility.threeLevers.extraMonthsNeeded} mahine extend karein.`,
      microLessonTitle: '30-Sec Lesson: Contribution Rate Beats Return Chasing Under 3 Years',
      microLesson:
        'For any 6–36 month goal, 85%+ of your final money comes from your own deposits — NOT market returns. Adding ₹376–₹500/month gives 100% certainty.',
      microLessonHinglish:
        '6–36 mahine ke goal mein 85%+ paisa aapki apni bachat se aata hai. ₹376–₹500/mo extra jodne se 100% certainty milti hai.',
      options: [
        {
          id: 'apply_exact_sip',
          label: `Step Up to ${formatINR(feasibility.threeLevers.recommendedMonthlySip)}/mo (Exact Fit)`,
          labelHinglish: `SIP ${formatINR(feasibility.threeLevers.recommendedMonthlySip)}/mo karein (Exact Fit)`,
          description: 'Hits exact inflation-adjusted target in 7% Debt with 0% equity risk.',
          descriptionHinglish: '0% equity risk ke saath exact target hit hoga.',
          applyPatch: { monthlySip: feasibility.threeLevers.recommendedMonthlySip, equityOptIn: false },
          projectedOutcome: feasibility.targetCost + 150,
        },
        {
          id: 'apply_buffered_sip',
          label: `Step Up to ${formatINR(targetSip)}/mo (Recommended Safety Buffer)`,
          labelHinglish: `SIP ${formatINR(targetSip)}/mo karein (Safe Buffer ke saath)`,
          description: 'Adds a clean buffer against surprise price hikes or RBI cuts.',
          descriptionHinglish: 'Price hike ya rate cut ke liye chhota extra safety buffer.',
          applyPatch: { monthlySip: targetSip, equityOptIn: false },
          projectedOutcome: feasibility.targetCost + 3100,
        },
        {
          id: 'apply_extend_months',
          label: `Keep ${formatINR(profile.monthlySip)}/mo & Extend +${feasibility.threeLevers.extraMonthsNeeded} Months`,
          labelHinglish: `${formatINR(profile.monthlySip)}/mo hi rakhein, +${feasibility.threeLevers.extraMonthsNeeded} Mahine Badhayein`,
          description: `Zero extra monthly budget needed; hits goal safely by Month ${feasibility.threeLevers.newTotalMonths}.`,
          descriptionHinglish: 'Monthly budget par koi bojh nahi — thoda extra time lein.',
          applyPatch: { horizonMonths: Math.min(36, feasibility.threeLevers.newTotalMonths), equityOptIn: false },
          projectedOutcome: feasibility.targetCost + 1400,
        },
      ],
    });
  };

  const handleToggleEquityOptIn = () => {
    if (!profile.equityOptIn) {
      onRequestConsent({
        id: `eq_optin_${Date.now()}`,
        sourceTab: 'Layer 1 · Optional Equity Sleeve',
        title: 'Opt In to Capped Large-Cap Equity Sleeve (Auto-Locks to 0% at ≤6m)',
        titleHinglish: 'Capped Equity Sleeve Opt-In Karein (Aakhri 6 Mahine mein 0% Lock)',
        badge: 'EXPLICIT OPT-IN ONLY',
        beforeSplit: feasibility.activePlanSplit,
        afterSplit: { savings: 15, debt: 65, equity: 20, gold: 0 },
        beforeProjected: feasibility.debtOnlyCorpus,
        afterProjected: feasibility.debtOnlyCorpus + 2900,
        targetCost: feasibility.targetCost,
        whySummary: `Adds a capped 20% Large-Cap Index MF sleeve early (not individual stocks), automatically tapering to 10% at M12 and 0% in the final 6 months.`,
        whySummaryHinglish: `Shuru mein maximum 20% Large-Cap Index MF (individual stocks nahi), jo aakhri 6 mahine mein automatically 0% ho jayegi.`,
        whatIfDoNothing: `Staying at 0% Equity keeps your ${profile.goalTitle} 100% shielded from stock swings.`,
        whatIfDoNothingHinglish: `0% Equity par rehne se market girne ka bilkul dar nahi rehta.`,
        devilsAdvocate: `Warning: 20% equity does NOT guarantee higher returns over 24 months — a -15% drop can temporarily dip your corpus by ₹2,000–₹3,000.`,
        devilsAdvocateHinglish: `Warning: Market girne par ₹2,000–₹3,000 ka temporary dip aa sakta hai.`,
        microLessonTitle: '30-Sec Lesson: Diversified Asset Classes Beat Single-Stock Bets',
        microLesson:
          'We allocate at the asset-class level (Liquid, Debt MF, optional Large-Cap Index) — never putting a fixed-date bike goal into individual stocks.',
        microLessonHinglish:
          'Fixed-date goals ke liye asset classes (Debt/Liquid) single stocks se kahin zyada safe hoti hain.',
        options: [
          {
            id: 'optin_confirm',
            label: 'Enable Capped 20% Equity Sleeve (Auto-Locks at ≤6m)',
            labelHinglish: 'Capped 20% Equity Sleeve On Karein',
            description: 'Governed strictly by Ruleset v2.4 glide path.',
            descriptionHinglish: 'Ruleset v2.4 ke andar safe glide path chalega.',
            applyPatch: { equityOptIn: true },
            projectedOutcome: feasibility.debtOnlyCorpus + 2900,
          },
        ],
      });
    } else {
      onUpdateProfile({ equityOptIn: false });
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Custom Natural-Language Goal Bar (Only when Custom selected) */}
      {(showCustomGoalBar || profile.id === 'custom') && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
            <Sparkles className="h-4 w-4 text-[#00B386]" />
            {isHi ? 'Apna Goal Simple Words Mein Likhein' : 'Type or Speak Any Life Goal (English / Hinglish)'}
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={nlPrompt}
              onChange={(e) => setNlPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleParseNl()}
              placeholder='Try: "Mujhe 18 mahine mein ₹1.5 lakh ka laptop aur trip plan karna hai, salary ₹45k"'
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-[#00D09C] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={handleSimulatedVoice}
              className={`flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                voiceActive ? 'border-rose-300 bg-rose-50 text-rose-700 animate-pulse' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Mic className="h-4 w-4 text-[#00B386]" />
              {voiceActive ? 'Listening...' : 'Voice Sample'}
            </button>
            <button
              type="button"
              onClick={() => handleParseNl()}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#00D09C] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#00b88a] transition"
            >
              <Send className="h-3.5 w-3.5" />
              Create Plan
            </button>
          </div>
          {nlFeedback && <p className="mt-2.5 text-xs font-semibold text-emerald-700">{nlFeedback}</p>}
        </div>
      )}

      {/* CRYSTAL-CLEAR WHO & WHAT BANNER (Immediately explains "Aarav's Bike Goal · 24 Months") */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-5 py-3.5 border border-slate-200/80 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-700">
          <span className="font-extrabold text-slate-900">
            {profile.name}, {profile.age} ({profile.city})
          </span>
          <span className="text-slate-300">•</span>
          <span>
            Salary <strong className="text-slate-900">{formatINR(profile.monthlyIncome)}/mo</strong>
          </span>
          <span className="text-slate-300">•</span>
          <span>
            Goal: <strong className="text-[#009973]">{isHi ? profile.goalTitleHinglish : profile.goalTitle}</strong>{' '}
            in <strong>{profile.horizonMonths} Months</strong>
          </span>
          {profile.hasSeparateEmergencyFund && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              <Lock className="h-3 w-3" /> Emergency Fund Safe ({formatINR(profile.emergencyFundAmount)})
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onResetPersona}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* MAIN CALM 2-COLUMN GROWW HERO: LEFT = GOAL CLARITY | RIGHT = 3-LEVER SOLVER */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT CARD: BIG CLEAR GOAL STATUS (7 cols) */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${statusMeta.pill}`}>
                {statusMeta.label}
              </span>
              <span className="text-xs font-semibold text-slate-400">
                Target Date: <strong className="text-slate-700">{feasibility.targetDateLabel}</strong>
              </span>
            </div>

            <div className="mt-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {isHi ? `${profile.goalTitleHinglish} (Inflation ke baad)` : `${profile.goalTitle} — Inflation-Adjusted Target`}
              </div>
              <div className="mt-1 flex flex-wrap items-baseline gap-3">
                <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
                  {formatINR(feasibility.targetCost)}
                </h1>
                <span className="text-sm font-medium text-slate-500">
                  ({formatINR(profile.todayCost)} today + {(profile.goalInflationRate * 100).toFixed(0)}%/yr price rise)
                </span>
              </div>
            </div>

            {/* Clean Visual Progress Bar */}
            <div className="mt-6 rounded-2xl bg-slate-50 p-4 border border-slate-100">
              <div className="flex items-end justify-between text-xs mb-2">
                <div>
                  <span className="font-semibold text-slate-500">Projected in Safe Debt (7%): </span>
                  <span className="text-base font-extrabold text-slate-900">
                    {formatINR(feasibility.activeProjectedCorpus)}
                  </span>
                </div>
                <span
                  className={`font-mono text-sm font-extrabold ${
                    fundedPct >= 99.5 ? 'text-emerald-600' : fundedPct >= 94 ? 'text-amber-600' : 'text-rose-600'
                  }`}
                >
                  {fundedPct.toFixed(1)}% Funded
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    fundedPct >= 99.5 ? 'bg-[#00D09C]' : fundedPct >= 94 ? 'bg-amber-400' : 'bg-rose-500'
                  }`}
                  style={{ width: `${Math.min(100, fundedPct)}%` }}
                />
              </div>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  Saved now: <strong className="text-slate-800">{formatINR(profile.currentSavings)}</strong> ({savedPct}%)
                </span>
                <span>
                  Monthly SIP: <strong className="text-slate-800">{formatINR(feasibility.effectiveMonthlySip)}/mo</strong>
                </span>
                <span>
                  Protected: <strong className="text-emerald-700">{feasibility.protectedCorpusPct}% Safe</strong>
                </span>
              </div>
            </div>

            {/* Honest 2-Sentence Plain-English Verdict */}
            <div className="mt-5 flex items-start gap-2.5 text-sm leading-relaxed text-slate-700">
              <span className="mt-0.5 shrink-0">{statusMeta.icon}</span>
              <p>{statusMeta.headline}</p>
            </div>
          </div>

          {/* Primary Actions at Bottom */}
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
            {feasibility.debtShortfall > 0 ? (
              <button
                type="button"
                onClick={handleTriggerSafeFixConsent}
                className="flex items-center gap-2 rounded-xl bg-[#00D09C] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#00b88a] transition"
              >
                <ShieldCheck className="h-4 w-4" />
                {isHi
                  ? `Safe Fix Approve Karein (+${formatINR(feasibility.threeLevers.addMonthlySipDelta)}/mo)`
                  : `Apply Safe Fix (+${formatINR(feasibility.threeLevers.addMonthlySipDelta)}/mo)`}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigateTab('scenario_sim')}
                className="flex items-center gap-2 rounded-xl bg-[#00D09C] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#00b88a] transition"
              >
                <CheckCircle2 className="h-4 w-4" />
                Goal Funded! Test Market Shocks →
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigateTab('allocation_engine')}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              Why This Plan? <ArrowRight className="h-3.5 w-3.5 text-[#00B386]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('market_lab')}
              className="ml-auto text-xs font-bold text-indigo-700 hover:underline"
            >
              Explore Top NSE Stocks (Layer 3) →
            </button>
          </div>
        </div>

        {/* RIGHT CARD: FRIENDLY 3-LEVER GAP SOLVER (5 cols) */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs lg:col-span-5 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              {isHi ? '3-Lever Gap Solver' : '3-Lever Gap Solver'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {isHi
                ? 'Koi bhi 1 slider ghumayein aur bina stock tension ke goal poora karein:'
                : 'Move any 1 slider to reach 100% funded with 0% equity risk:'}
            </p>

            <div className="mt-6 space-y-6">
              {/* Lever 1: SIP */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-700">1. Monthly Saving (SIP)</span>
                  <span className="font-mono text-base font-extrabold text-[#009973]">
                    {formatINR(profile.monthlySip)}/mo
                  </span>
                </div>
                <input
                  type="range"
                  min={1000}
                  max={10000}
                  step={100}
                  value={profile.monthlySip}
                  onChange={(e) => onUpdateProfile({ monthlySip: Number(e.target.value) })}
                  className="groww-slider mt-2.5 w-full"
                />
                <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                  <span>₹1,000</span>
                  <span className="font-semibold text-emerald-700">
                    Needed: {formatINR(feasibility.debtRequiredSip)}/mo
                  </span>
                  <span>₹10,000</span>
                </div>
              </div>

              {/* Lever 2: Timeline */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-700">2. Time to Buy (Months)</span>
                  <span className="font-mono text-base font-extrabold text-slate-900">
                    {profile.horizonMonths} Months
                  </span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={36}
                  step={1}
                  value={profile.horizonMonths}
                  onChange={(e) => onUpdateProfile({ horizonMonths: Number(e.target.value) })}
                  className="groww-slider mt-2.5 w-full"
                />
                <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                  <span>6m</span>
                  <span>
                    {feasibility.threeLevers.extraMonthsNeeded > 0
                      ? `Or extend +${feasibility.threeLevers.extraMonthsNeeded}m (M${feasibility.threeLevers.newTotalMonths})`
                      : 'Timeline funded ✓'}
                  </span>
                  <span>36m</span>
                </div>
              </div>

              {/* Lever 3: Budget */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-700">3. {profile.goalTitle} Budget Today</span>
                  <span className="font-mono text-base font-extrabold text-slate-900">
                    {formatINR(profile.todayCost)}
                  </span>
                </div>
                <input
                  type="range"
                  min={40000}
                  max={250000}
                  step={2000}
                  value={profile.todayCost}
                  onChange={(e) => onUpdateProfile({ todayCost: Number(e.target.value) })}
                  className="groww-slider mt-2.5 w-full"
                />
                <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                  <span>₹40k</span>
                  <span>Inflated: {formatINR(feasibility.targetCost)}</span>
                  <span>₹2.5L</span>
                </div>
              </div>
            </div>
          </div>

          {/* Clean Round-Up Toggle */}
          <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl bg-emerald-50/70 px-4 py-3 border border-emerald-100">
            <div>
              <div className="text-xs font-bold text-emerald-950">
                Salary-Day Round-Up (+₹350/mo)
              </div>
              <div className="text-[11px] text-emerald-700">
                Auto-sweeps UPI spare change into Safe Debt
              </div>
            </div>
            <button
              type="button"
              onClick={() => onUpdateProfile({ roundUpEnabled: !profile.roundUpEnabled })}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                profile.roundUpEnabled ? 'bg-[#00D09C]' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition mt-0.5 ${
                  profile.roundUpEnabled ? 'translate-x-5.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* CLEAN 3-OPTION COMPARISON (Savings vs Debt MF vs Optional Capped Equity) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="text-xs font-bold text-slate-400">Bank Savings Account (3%)</div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900">
            {formatINR(feasibility.savingsOnlyCorpus)}
          </div>
          <div className="mt-1 text-xs font-semibold text-rose-600">
            {feasibility.savingsShortfall > 0
              ? `Short by ${formatINR(feasibility.savingsShortfall)} · Loses to inflation`
              : 'Target achieved in Savings'}
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            {compoundingMode === 'monthly_effective' ? 'Effective Monthly SIPs' : 'Strict Annual Compounding'}
          </div>
        </div>

        <div className="rounded-2xl border-2 border-[#00D09C] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#009973]">Short-Duration Debt MF (7%*)</span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
              RECOMMENDED BASE
            </span>
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900">
            {formatINR(feasibility.debtOnlyCorpus)}
          </div>
          <div
            className={`mt-1 text-xs font-semibold ${
              feasibility.debtShortfall > 0 ? 'text-amber-600' : 'text-emerald-600'
            }`}
          >
            {feasibility.debtShortfall > 0
              ? `Short by ${formatINR(feasibility.debtShortfall)} · Needs ${formatINR(feasibility.debtRequiredSip)}/mo`
              : `100% Funded! (+${formatINR(feasibility.debtOnlyCorpus - feasibility.targetCost)} buffer)`}
          </div>
          <div className="mt-2 text-[11px] text-slate-500">
            Asset-class level · 0% stock market crash risk
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Optional Capped Equity MF</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                OPT-IN ONLY
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <span className="text-lg font-extrabold text-slate-900">
                {profile.equityOptIn ? '20% Capped Active' : 'OFF (0% Equity)'}
              </span>
              <button
                type="button"
                onClick={handleToggleEquityOptIn}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  profile.equityOptIn
                    ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {profile.equityOptIn ? 'Turn Off' : 'Preview'}
              </button>
            </div>
          </div>
          <div className="mt-2 text-[11px] text-slate-500">
            {profile.equityOptIn
              ? 'Tapers automatically to 0% in final 6 months.'
              : 'Not individual stocks — diversified Large-Cap Index only.'}
          </div>
        </div>
      </div>

      {/* CLEAN COLLAPSIBLE ACCORDION CARDS: DIP PLAYBOOK + IS STOCK MARKET GAMBLING? */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Dip Playbook Accordion */}
        <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden">
          <button
            type="button"
            onClick={() => setShowPlaybook(!showPlaybook)}
            className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-slate-50/60 transition"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <HeartHandshake className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-slate-900">
                  Calm-State &quot;Dip Playbook&quot;
                </div>
                <div className="text-xs text-slate-500">
                  Pre-commit how you&apos;ll respond if markets drop -15% at Month 18
                </div>
              </div>
            </div>
            {showPlaybook ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
          </button>

          {showPlaybook && (
            <div className="border-t border-slate-100 p-4 space-y-2">
              {(
                [
                  { id: 'hold_extend', title: 'Hold Steady & Extend Deadline +2 Months', desc: 'Zero panic selling at the bottom; route new SIPs to safe Debt.' },
                  { id: 'topup_debt', title: 'Add Small +₹500/mo Safe Debt Buffer', desc: 'Keep exact target date without chasing risky stocks.' },
                  { id: 'pause_protect', title: 'Route 100% New SIPs to Liquid & Protect Floor', desc: 'Lock remaining contributions safely with zero forced exit.' },
                ] as { id: DipPlaybookOption; title: string; desc: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateProfile({ dipPlaybook: opt.id })}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    profile.dipPlaybook === opt.id
                      ? 'border-[#00D09C] bg-emerald-50/50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900">{opt.title}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500">{opt.desc}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Why Investing Isn't Gambling Accordion */}
        <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden">
          <button
            type="button"
            onClick={() => setShowMythProof(!showMythProof)}
            className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-slate-50/60 transition"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#00B386]">
                <HelpCircle className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-slate-900">
                  Is Investing Gambling? (30-Second Proof)
                </div>
                <div className="text-xs text-slate-500">
                  Why matching your goal date to the right asset beats tips &amp; F&amp;O
                </div>
              </div>
            </div>
            {showMythProof ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
          </button>

          {showMythProof && (
            <div className="border-t border-slate-100 p-4 space-y-2.5 text-xs text-slate-600 leading-relaxed">
              <p>
                <strong className="text-slate-900">1. Every Indian cycle recovered (2016–2026):</strong> Through Demonetization, COVID (2020), and 2022 rate hikes, short-duration AAA debt delivered steady ~7% while broad equity recovered every cycle over 5+ years.
              </p>
              <p>
                <strong className="text-slate-900">2. Right tool for the right date:</strong> Putting 24-month bike money into volatile small-cap tips feels like gambling because the horizon doesn&apos;t match. Debt/Liquid protects fixed dates.
              </p>
              <p>
                <strong className="text-slate-900">3. Automatic Final-6-Month Lock:</strong> Six months before your purchase date, equity locks to 0% automatically so a sudden crash can never snatch your goal away.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Subtle Compliance Note */}
      {frictionMode === 'real_world_friction' && (
        <div className="rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-900 border border-amber-200">
          <strong>Real-World Friction Mode Active:</strong> {feasibility.friction.taxExplanation}
        </div>
      )}
    </div>
  );
};
