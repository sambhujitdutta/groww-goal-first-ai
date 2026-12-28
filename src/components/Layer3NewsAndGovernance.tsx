import React, { useState } from 'react';
import {
  Newspaper,
  ShieldAlert,
  Lock,
  CheckCircle2,
  FileCheck2,
  Gauge,
  AlertTriangle,
  Power,
  RotateCcw,
} from 'lucide-react';
import { DAILY_NEWS_FEED, NewsMacroItem } from '../data/nseSandboxData';
import { FeasibilityResult, GoalProfile, LanguageMode, formatINR } from '../engine/allocationEngine';
import { KillSwitchEvaluation, KillSwitchState } from '../engine/consensusEngine';
import { AuditLogEntry } from '../types';

interface Layer3NewsAndGovernanceProps {
  profile: GoalProfile;
  feasibility: FeasibilityResult;
  language: LanguageMode;
  killSwitches: KillSwitchState;
  killSwitchEval: KillSwitchEvaluation;
  auditLogs: AuditLogEntry[];
  onToggleKillSwitch: (key: keyof KillSwitchState) => void;
  onResetKillSwitches: () => void;
}

export const Layer3NewsAndGovernance: React.FC<Layer3NewsAndGovernanceProps> = ({
  profile,
  feasibility,
  language,
  killSwitches,
  killSwitchEval,
  auditLogs,
  onToggleKillSwitch,
  onResetKillSwitches,
}) => {
  const isHi = language === 'hinglish';
  const [newsFilter, setNewsFilter] = useState<'ALL' | NewsMacroItem['signalClass']>('ALL');

  const computeNewsRupeeImpact = (item: NewsMacroItem): string => {
    switch (item.impactType) {
      case 'auto_inflation':
        return profile.goalCategory === 'vehicle'
          ? `Watch: +${formatINR(Math.round(profile.todayCost * 0.03))} to +${formatINR(Math.round(profile.todayCost * 0.05))} target price drift`
          : '₹0 direct impact on non-vehicle goal';
      case 'fii_outflow':
        return feasibility.activePlanSplit.equity === 0
          ? '₹0 impact (100% Debt/Liquid Shield)'
          : `~₹${Math.round(profile.currentSavings * (feasibility.activePlanSplit.equity / 100) * 0.01)} temporary noise`;
      case 'rbi_cut':
        return `Modest net ~${formatINR(-550)} over 24m (offset by bond-price lift → Hold Steady)`;
      case 'crude_drop':
        return 'Cushions secondary inflation by ~₹400–₹800 over 24m';
      case 'gold_hedge':
        return '₹0 immediate impact (0% Gold active on 24m track)';
      default:
        return '₹0 direct impact — stay focused on monthly SIP discipline';
    }
  };

  const filteredNews =
    newsFilter === 'ALL'
      ? DAILY_NEWS_FEED
      : DAILY_NEWS_FEED.filter((n) => n.signalClass === newsFilter);

  const approvals = auditLogs.filter((l) => l.decision === 'APPROVED').length;
  const holds = auditLogs.filter((l) => l.decision === 'HOLD_STEADY').length;

  return (
    <div className="space-y-6">
      {/* LIVE 5-POINT AI SAFETY & KILL-SWITCH CONTROL PANEL */}
      <div className="rounded-2xl border-2 border-slate-900 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                  killSwitchEval.fallbackActive
                    ? 'bg-rose-600 text-white animate-pulse'
                    : 'bg-emerald-600 text-white'
                }`}
              >
                <Power className="h-3 w-3" />
                {killSwitchEval.fallbackActive ? 'SAFE FALLBACK ENGAGED' : 'ALL 5 SWITCHES NOMINAL'}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Interactive Judge Simulation — Trip any switch to verify fail-safe lock
              </span>
            </div>
            <h2 className="mt-1.5 text-lg font-extrabold text-slate-900">
              5-Point AI Safety &amp; Kill-Switch Architecture (SEBI Reg 16C Governance)
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              {isHi ? killSwitchEval.bannerDetailHinglish : killSwitchEval.bannerDetail}
            </p>
          </div>
          {killSwitchEval.fallbackActive && (
            <button
              type="button"
              onClick={onResetKillSwitches}
              className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 transition"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#00D09C]" />
              Reset All Kill-Switches
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {(
            [
              {
                key: 'staleData',
                num: '1',
                title: 'Stale-Data Switch',
                desc: 'Trips if exchange/AMFI feed lags >24h',
              },
              {
                key: 'sourceConflict',
                num: '2',
                title: 'Source-Conflict Switch',
                desc: 'Trips if FII/DII vs technicals conflict sharply',
              },
              {
                key: 'lowConfidence',
                num: '3',
                title: 'Low-Confidence Switch',
                desc: 'Trips if regime match confidence <65%',
              },
              {
                key: 'backtestDrift',
                num: '4',
                title: 'Backtest-Drift Switch',
                desc: 'Trips if realized volatility >2σ vs 10Y band',
              },
            ] as { key: keyof KillSwitchState; num: string; title: string; desc: string }[]
          ).map((sw) => {
            const tripped = killSwitches[sw.key];
            return (
              <button
                key={sw.key}
                type="button"
                onClick={() => onToggleKillSwitch(sw.key)}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                  tripped
                    ? 'border-rose-400 bg-rose-50 ring-2 ring-rose-200'
                    : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-slate-500">
                      SWITCH #{sw.num}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${
                        tripped ? 'bg-rose-600 text-white' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {tripped ? 'TRIPPED' : 'OK'}
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs font-extrabold text-slate-900">{sw.title}</div>
                  <div className="mt-0.5 text-[11px] text-slate-600">{sw.desc}</div>
                </div>
                <div className="mt-2.5 text-[10px] font-bold text-indigo-700">
                  {tripped ? 'Click to Clear' : 'Click to Trip Test →'}
                </div>
              </button>
            );
          })}

          {/* Switch #5: Immutable Hard Goal Protection Lock */}
          <div className="flex flex-col justify-between rounded-xl border-2 border-[#00D09C] bg-emerald-50/70 p-3.5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold text-emerald-800">SWITCH #5</span>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-700 px-2 py-0.5 text-[9px] font-extrabold text-white">
                  <Lock className="h-2.5 w-2.5" /> ALWAYS ON
                </span>
              </div>
              <div className="mt-1.5 text-xs font-extrabold text-emerald-950">
                Hard Goal-Protection Lock
              </div>
              <div className="mt-0.5 text-[11px] text-emerald-800">
                Immutable in code: AI can NEVER bypass ≤6m 0% Equity cap.
              </div>
            </div>
            <div className="mt-2.5 text-[10px] font-extrabold text-emerald-700">
              Non-Overridable Shield ✓
            </div>
          </div>
        </div>
      </div>

      {/* DAILY INDIAN NEWS & MACRO PULSE FEED + PMx NORTH STAR SCORECARD */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Daily News & Macro Pulse (7 cols) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Newspaper className="h-4 w-4 text-blue-600" />
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Daily Indian Financial News &amp; Macro Pulse
                </h3>
                <p className="text-[11px] text-slate-500">
                  Every headline tagged Tailwind / Headwind / Noise with exact impact on {profile.name}&apos;s goal
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1 text-[10px] font-bold">
              {(['ALL', 'Tailwind', 'Headwind', 'Noise — Ignore'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setNewsFilter(f)}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    newsFilter === f
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 space-y-3">
            {filteredNews.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 hover:bg-white transition"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
                    <span className="rounded bg-white px-2 py-0.5 text-slate-700 ring-1 ring-slate-200">
                      {item.source}
                    </span>
                    <span>{item.category}</span>
                    <span>· {item.date}</span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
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

                <h4 className="mt-2 text-xs font-extrabold text-slate-900">
                  {isHi ? item.headlineHinglish : item.headline}
                </h4>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-1.5 text-[11px] ring-1 ring-slate-200/80">
                  <span className="font-bold text-emerald-800">
                    Goal Rupee Impact: <span className="font-semibold text-slate-800">{computeNewsRupeeImpact(item)}</span>
                  </span>
                </div>

                <p className="mt-1.5 text-[11px] text-slate-600">
                  <strong>1-Line Lesson:</strong> {isHi ? item.takeawayHinglish : item.takeaway}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* PMx North Star & Guardrail Scorecard (5 cols) */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Gauge className="h-4 w-4 text-[#00B386]" />
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Goal Outcome Scorecard &amp; PMx Guardrails
                </h3>
                <p className="text-[11px] text-slate-500">
                  Aligned strictly with user goal completion — never F&amp;O churn
                </p>
              </div>
            </div>

            {/* North Star Metric */}
            <div className="rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 p-4 text-white">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                NORTH STAR METRIC (YEAR-1 TARGET)
              </div>
              <div className="mt-1 text-lg font-extrabold">
                % of Active Goals Funded On Time Within Agreed Risk Bounds
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-mono text-2xl font-extrabold text-[#00D09C]">≥ 78%</span>
                <span className="text-[11px] text-slate-300">
                  vs. ~42% unmanaged retail baseline · 2M Year-1 users
                </span>
              </div>
            </div>

            {/* Guardrail Metrics Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <GuardrailTile
                label="Near-Term Equity Breach"
                value="0.0%"
                sub="Hard Lock ≤6m enforced"
                good
              />
              <GuardrailTile
                label="F&O Cross-Sell to Goal Users"
                value="0.0%"
                sub="Strict ethics firewall"
                good
              />
              <GuardrailTile
                label="Panic Exit Rate in Dips"
                value="< 6%"
                sub="Dip Playbook + Safe-Pause"
                good
              />
              <GuardrailTile
                label="AI Hallucination / Math Error"
                value="0.0%"
                sub="100% deterministic math"
                good
              />
              <GuardrailTile
                label="Consent Approval Rate"
                value={`${auditLogs.length > 1 ? Math.round(((approvals + holds) / Math.max(1, auditLogs.length)) * 100) : 100}%`}
                sub={`Live session: ${approvals} approved · ${holds} held`}
                good
              />
              <GuardrailTile
                label="AI Cost / Active User / Mo"
                value="₹0.60–1.50"
                sub="Shared daily lenses + rules"
                good
              />
            </div>

            <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-[11px] text-blue-950">
              <div className="font-extrabold">Groww Business Value Without Harming Users</div>
              <p className="mt-1 leading-relaxed">
                Graduation funnel: First-salary earners who hit their Bike/Camera goal build lifelong trust on Groww — lowering CAC, lifting 24-month SIP retention, and organically graduating to long-term SIPs &amp; Groww RIA advisory (never F&amp;O).
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* REAL-TIME SEBI REG 16C AUDIT & CONSENT HISTORY LEDGER */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 text-[#00B386]" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                SEBI Reg 16C Live Audit &amp; Consent History Log ({auditLogs.length} Records)
              </h3>
              <p className="text-xs text-slate-500">
                Immutable ledger recording ruleset version, model version, data snapshot, explanation shown, and user consent
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-800 ring-1 ring-emerald-200">
            <CheckCircle2 className="h-3 w-3" /> Real-Time Session Ledger
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2">Timestamp</th>
                <th className="px-3 py-2">User / Trigger</th>
                <th className="px-3 py-2 text-center">Decision</th>
                <th className="px-3 py-2">Versions &amp; Data Snapshot</th>
                <th className="px-3 py-2">Before → After &amp; Consent Record</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/60">
                  <td className="px-3 py-2.5 font-mono text-[11px] whitespace-nowrap text-slate-600">
                    {log.timestamp}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-bold text-slate-900">{log.personaName}</div>
                    <div className="text-[11px] text-slate-500">{log.trigger}</div>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        log.decision === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : log.decision === 'HOLD_STEADY'
                            ? 'bg-blue-100 text-blue-800'
                            : log.decision === 'AI_REFUSAL'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {log.decision}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[10px] text-slate-600">
                    <div>{log.rulesetVersion}</div>
                    <div>{log.modelVersion}</div>
                    <div className="text-slate-400">{log.dataTimestamp}</div>
                  </td>
                  <td className="px-3 py-2.5 text-[11px] text-slate-700">
                    <div className="font-semibold text-slate-900">
                      {log.beforeSummary} → {log.afterSummary}
                    </div>
                    <div className="mt-0.5 text-slate-500">{log.userAcknowledgement}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const GuardrailTile: React.FC<{
  label: string;
  value: string;
  sub: string;
  good?: boolean;
}> = ({ label, value, sub, good }) => (
  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
    <div className="text-[10px] font-bold uppercase text-slate-500">{label}</div>
    <div className={`mt-1 font-mono text-lg font-extrabold ${good ? 'text-emerald-700' : 'text-slate-900'}`}>
      {value}
    </div>
    <div className="text-[10px] text-slate-500">{sub}</div>
  </div>
);
