import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  AlertTriangle,
  BookOpen,
  Lock,
  CheckCircle2,
  Sliders,
  Pause,
  Scale,
} from 'lucide-react';
import {
  AssetSplit,
  LanguageMode,
  MODEL_VERSION,
  RULESET_VERSION,
  ScenarioUserOption,
  formatINR,
} from '../engine/allocationEngine';
import { KillSwitchEvaluation } from '../engine/consensusEngine';
import { ConsentProposal } from '../types';

interface ConsentApprovalModalProps {
  proposal: ConsentProposal;
  language: LanguageMode;
  killSwitchEval: KillSwitchEvaluation;
  onApprove: (option: ScenarioUserOption) => void;
  onAdjustManually: () => void;
  onHoldSteady: () => void;
  onClose: () => void;
}

export const ConsentApprovalModal: React.FC<ConsentApprovalModalProps> = ({
  proposal,
  language,
  killSwitchEval,
  onApprove,
  onAdjustManually,
  onHoldSteady,
  onClose,
}) => {
  const isHi = language === 'hinglish';
  const [selectedOptId, setSelectedOptId] = useState<string>(
    proposal.options[0]?.id ?? ''
  );
  const [userConsentChecked, setUserConsentChecked] = useState(true);

  const selectedOption =
    proposal.options.find((o) => o.id === selectedOptId) ?? proposal.options[0];

  const isEquityIncreaseBlocked =
    killSwitchEval.fallbackActive &&
    (proposal.afterSplit.equity > proposal.beforeSplit.equity ||
      Boolean(selectedOption?.applyPatch.equityOptIn));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-5 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-modal-title"
    >
      <div className="my-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
        {/* Top Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-900 px-5 py-4 text-white">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#00D09C]/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#00D09C] ring-1 ring-[#00D09C]/40">
                <Lock className="h-3 w-3" />
                HUMAN-IN-THE-LOOP CONSENT REQUIRED
              </span>
              <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-200">
                {proposal.badge}
              </span>
            </div>
            <h2 id="consent-modal-title" className="mt-1.5 text-lg font-extrabold leading-snug">
              {isHi ? proposal.titleHinglish : proposal.title}
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Source: {proposal.sourceTab} · Zero autonomous money movement
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="max-h-[75vh] overflow-y-auto p-5 space-y-4">
          {/* Kill-Switch Warning if Active */}
          {killSwitchEval.fallbackActive && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-xs text-rose-900">
              <div className="flex items-center gap-1.5 font-extrabold text-rose-800">
                <AlertTriangle className="h-4 w-4 text-rose-600" />
                AI Kill-Switch Active ({killSwitchEval.trippedSwitches.join(', ')})
              </div>
              <p className="mt-1 text-[11px]">
                Dynamic AI optimization is paused. Risk-increasing changes are locked — you may only choose safe{' '}
                <strong>Hold Steady</strong> or deterministic capital-protection adjustments.
              </p>
            </div>
          )}

          {/* Replayed Dip Playbook Banner (when triggered by M18 Dip) */}
          {proposal.replayedDipPlaybook && (
            <div className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2.5 text-xs font-semibold text-indigo-950">
              <Lock className="h-4 w-4 shrink-0 text-indigo-600" />
              <span>
                <strong>Your Calm-State Promise:</strong> {proposal.replayedDipPlaybook}
              </span>
            </div>
          )}

          {/* 1. VISUAL BEFORE vs AFTER ALLOCATION BARS & PROJECTED CORPUS IMPACT */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <SplitComparisonCard
              title="Before Change"
              split={proposal.beforeSplit}
              projected={proposal.beforeProjected}
              target={proposal.targetCost}
              highlight={false}
            />
            <SplitComparisonCard
              title="After Proposed Plan"
              split={proposal.afterSplit}
              projected={selectedOption?.projectedOutcome ?? proposal.afterProjected}
              target={proposal.targetCost}
              highlight={true}
            />
          </div>

          {/* 2. SUMMARIZED PLAIN-ENGLISH / HINGLISH "WHY" */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
              Why This Change Is Proposed (5–10 Yr Evidence + Deterministic Rules)
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-800">
              {isHi ? proposal.whySummaryHinglish : proposal.whySummary}
            </p>
          </div>

          {/* 3. TRADE-OFFS, DEVIL'S ADVOCATE & "WHAT IF I DO NOTHING" */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-extrabold text-slate-800">
                What Happens If I Do Nothing?
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                {isHi ? proposal.whatIfDoNothingHinglish : proposal.whatIfDoNothing}
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
              <div className="flex items-center gap-1 text-[11px] font-extrabold text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                Devil&apos;s Advocate &amp; Trade-Offs
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-amber-950">
                {isHi ? proposal.devilsAdvocateHinglish : proposal.devilsAdvocate}
              </p>
            </div>
          </div>

          {/* Selectable User Action Choices */}
          {proposal.options.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                Choose How You Want to Proceed
              </div>
              {proposal.options.map((opt) => {
                const isSelected = opt.id === selectedOptId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedOptId(opt.id)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? 'border-[#00D09C] bg-emerald-50/50 ring-1 ring-[#00D09C]/30'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-slate-900">
                        {isHi ? opt.labelHinglish : opt.label}
                      </span>
                      <span className="font-mono text-xs font-bold text-emerald-700">
                        Est. {formatINR(opt.projectedOutcome)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-600">
                      {isHi ? opt.descriptionHinglish : opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {/* 4. 30-SECOND MICRO-LESSON */}
          <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-blue-900">
              <BookOpen className="h-3.5 w-3.5 text-blue-600" />
              {proposal.microLessonTitle}
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-blue-950">
              {isHi ? proposal.microLessonHinglish : proposal.microLesson}
            </p>
          </div>

          {/* 5. POINT-OF-OUTPUT SEBI REG 16C COMPLIANCE & BOUNDARY BANNER */}
          <div className="rounded-xl border border-slate-300 bg-slate-100 p-3 text-[11px] text-slate-700 space-y-2">
            <div className="flex items-start gap-2">
              <Scale className="mt-0.5 h-4 w-4 shrink-0 text-slate-700" />
              <div>
                <strong className="text-slate-900">
                  SEBI Reg 16C Regulatory Boundary &amp; Audit Disclosure:
                </strong>{' '}
                AI-Assisted Deterministic Projection · {RULESET_VERSION} · {MODEL_VERSION} · Asset-Class Educational Modeling separated from SEBI-Registered Investment Adviser (Groww RIA) personalized proposals. Projections are illustrative and NOT guaranteed returns.
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer pt-1 border-t border-slate-200 font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={userConsentChecked}
                onChange={(e) => setUserConsentChecked(e.target.checked)}
                className="h-4 w-4 rounded accent-[#00D09C]"
              />
              <span>
                I have reviewed the trade-offs and explicitly authorize logging/applying this asset-class plan change.
              </span>
            </label>
          </div>
        </div>

        {/* 6. THREE CLEAR ACTION BUTTONS */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          <button
            type="button"
            onClick={onHoldSteady}
            className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-100 transition"
          >
            <Pause className="h-3.5 w-3.5" />
            Hold Steady (Do Nothing)
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onAdjustManually}
              className="flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-extrabold text-blue-800 hover:bg-blue-100 transition"
            >
              <Sliders className="h-3.5 w-3.5" />
              Adjust Manually
            </button>
            <button
              type="button"
              disabled={!userConsentChecked || isEquityIncreaseBlocked || !selectedOption}
              onClick={() => selectedOption && onApprove(selectedOption)}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition ${
                !userConsentChecked || isEquityIncreaseBlocked
                  ? 'bg-slate-400 cursor-not-allowed'
                  : 'bg-[#00D09C] hover:bg-[#00b88a]'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              {isEquityIncreaseBlocked
                ? 'Blocked by Kill-Switch'
                : 'Approve & Log Change'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const SplitComparisonCard: React.FC<{
  title: string;
  split: AssetSplit;
  projected: number;
  target: number;
  highlight: boolean;
}> = ({ title, split, projected, target, highlight }) => {
  const ratio = Math.min(125, Math.round((projected / Math.max(1, target)) * 1000) / 10);
  return (
    <div
      className={`rounded-xl border p-3.5 ${
        highlight
          ? 'border-[#00D09C] bg-emerald-50/40'
          : 'border-slate-200 bg-slate-50/70'
      }`}
    >
      <div className="flex items-center justify-between text-xs font-extrabold">
        <span className={highlight ? 'text-emerald-900' : 'text-slate-700'}>{title}</span>
        <span className="font-mono text-slate-900">{formatINR(projected)}</span>
      </div>

      {/* Allocation Bar */}
      <div className="mt-2 flex h-3 w-full overflow-hidden rounded-full bg-slate-200">
        {split.savings > 0 && <div style={{ width: `${split.savings}%` }} className="bg-sky-500" />}
        {split.debt > 0 && <div style={{ width: `${split.debt}%` }} className="bg-[#00D09C]" />}
        {split.equity > 0 && <div style={{ width: `${split.equity}%` }} className="bg-indigo-600" />}
        {split.gold > 0 && <div style={{ width: `${split.gold}%` }} className="bg-amber-400" />}
      </div>

      <div className="mt-2 flex flex-wrap justify-between gap-1 font-mono text-[10px] font-semibold text-slate-600">
        <span>Liq {split.savings}%</span>
        <span>Debt {split.debt}%</span>
        <span>Eq {split.equity}%</span>
        <span className={ratio >= 99 ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
          {ratio}% of {formatINR(target)}
        </span>
      </div>
    </div>
  );
};
