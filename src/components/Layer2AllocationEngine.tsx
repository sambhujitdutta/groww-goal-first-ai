import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceArea,
} from 'recharts';
import {
  Cpu,
  Lock,
  ShieldCheck,
  Link2,
  AlertTriangle,
  CheckCircle2,
  Coins,
  Scale,
  ArrowRight,
} from 'lucide-react';
import {
  ALLOCATION_RULE_TABLE,
  FeasibilityResult,
  GoalProfile,
  LanguageMode,
  RULESET_VERSION,
  formatINR,
} from '../engine/allocationEngine';
import { ActiveTab } from '../types';

interface Layer2AllocationEngineProps {
  profile: GoalProfile;
  feasibility: FeasibilityResult;
  language: LanguageMode;
  onUpdateProfile: (patch: Partial<GoalProfile>) => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

export const Layer2AllocationEngine: React.FC<Layer2AllocationEngineProps> = ({
  profile,
  feasibility,
  language,
  onUpdateProfile,
  onNavigateTab,
}) => {
  const isHi = language === 'hinglish';
  const split = feasibility.activePlanSplit;
  const lockStartMonth = Math.max(0, profile.horizonMonths - 6);

  const toggleExternalLink = () => {
    onUpdateProfile({
      externalHoldings: {
        ...profile.externalHoldings,
        linked: !profile.externalHoldings.linked,
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Clean Calm Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-50 px-3 py-0.5 text-[11px] font-extrabold text-emerald-700">
              {RULESET_VERSION}
            </span>
            <span className="text-xs font-medium text-slate-400">
              Asset-Class Level · Zero Individual Stock Guessing
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            {isHi
              ? 'Allocation Engine & Auto-Protection Glide Path'
              : 'How Your Money Is Split & Protected Over Time'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {isHi
              ? 'Jaise-jaise deadline paas aati hai, plan automatically paisa safe Debt/Liquid mein lock kar deta hai.'
              : 'As your purchase date gets closer, deterministic rules automatically shift your money into safe Debt & Liquid.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onUpdateProfile({ equityOptIn: !profile.equityOptIn })}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              profile.equityOptIn
                ? 'bg-indigo-600 text-white shadow-xs hover:bg-indigo-700'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {profile.equityOptIn ? 'Viewing: 20% Capped Equity Glide Path' : 'Compare: 20% Capped Equity Glide Path'}
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('scenario_sim')}
            className="flex items-center gap-1.5 rounded-full bg-[#00D09C] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#00b88a] transition"
          >
            Test 6 Market Shocks <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Split Card + Dynamic Glide-Path Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Starting Split (4 cols) */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Starting Split ({profile.horizonMonths} Months Left)
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Rule Band: <strong className="text-slate-800">{feasibility.activeRuleBand.rangeLabel}</strong> · Equity Cap:{' '}
              <strong className="text-indigo-700">{feasibility.activeRuleBand.maxEquityCap}%</strong>
            </p>

            {/* Clean Visual Progress Split */}
            <div className="mt-5 flex h-4 w-full overflow-hidden rounded-full bg-slate-100">
              {split.savings > 0 && <div style={{ width: `${split.savings}%` }} className="bg-sky-500" />}
              {split.debt > 0 && <div style={{ width: `${split.debt}%` }} className="bg-[#00D09C]" />}
              {split.equity > 0 && <div style={{ width: `${split.equity}%` }} className="bg-indigo-600" />}
              {split.gold > 0 && <div style={{ width: `${split.gold}%` }} className="bg-amber-400" />}
            </div>

            <div className="mt-5 space-y-3.5">
              <AssetRow
                color="bg-sky-500"
                label="Savings / Liquid & Overnight"
                pct={split.savings}
                rupees={Math.round((profile.currentSavings * split.savings) / 100)}
                note="Instant cash buffer (3%–6%)"
              />
              <AssetRow
                color="bg-[#00D09C]"
                label="Short-Duration AAA Debt MF"
                pct={split.debt}
                rupees={Math.round((profile.currentSavings * split.debt) / 100)}
                note="Core stability engine (7% illustrative)"
              />
              <AssetRow
                color="bg-indigo-600"
                label="Large-Cap Index MF (Opt-In)"
                pct={split.equity}
                rupees={Math.round((profile.currentSavings * split.equity) / 100)}
                note="Auto-tapers to 0% in final 6 months"
              />
              <AssetRow
                color="bg-amber-400"
                label="Gold ETF Hedge (25–36m)"
                pct={split.gold}
                rupees={Math.round((profile.currentSavings * split.gold) / 100)}
                note="Optional 3-year diversifier"
              />
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-amber-950">
            <div className="flex items-center gap-1.5 font-extrabold text-amber-900">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              No Forced Sell-After-Dip Rule
            </div>
            <p className="mt-1 text-[11px]">
              If equity drops &gt;10% near the deadline, we <strong>never panic-sell at the bottom</strong> — we replay your Dip Playbook and route new SIPs into Debt/Liquid.
            </p>
          </div>
        </div>

        {/* Dynamic Glide-Path Area Chart (8 cols) */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {profile.horizonMonths}-Month Auto-Protection Glide Path
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Shaded rose zone highlights the <strong className="text-rose-700">Final 6-Month Hard Lock (0% Equity)</strong>
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 border border-rose-200">
              <Lock className="h-3.5 w-3.5" />
              Hard Lock: M{lockStartMonth}–M{profile.horizonMonths}
            </span>
          </div>

          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={feasibility.glidePath} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis unit="%" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  formatter={(value: unknown, name: unknown) => [`${value}%`, String(name)]}
                  contentStyle={{ borderRadius: 14, borderColor: '#e2e8f0', fontSize: 12 }}
                />
                <ReferenceArea
                  x1={`M${lockStartMonth}`}
                  x2={`M${profile.horizonMonths}`}
                  fill="#ffe4e6"
                  fillOpacity={0.48}
                  label={{ value: '0% EQUITY LOCK', position: 'insideTop', fill: '#be123c', fontSize: 10, fontWeight: 700 }}
                />
                <Area type="stepAfter" dataKey="savingsPct" stackId="1" stroke="#0ea5e9" fill="#38bdf8" fillOpacity={0.75} name="Savings / Liquid" />
                <Area type="stepAfter" dataKey="debtPct" stackId="1" stroke="#00b386" fill="#00d09c" fillOpacity={0.8} name="Debt MF" />
                <Area type="stepAfter" dataKey="equityPct" stackId="1" stroke="#4f46e5" fill="#6366f1" fillOpacity={0.8} name="Optional Equity MF" />
                <Area type="stepAfter" dataKey="goldPct" stackId="1" stroke="#d97706" fill="#fbbf24" fillOpacity={0.8} name="Gold ETF" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* CLEAN DETERMINISTIC RULE TABLE */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Deterministic Governance Rules ({RULESET_VERSION})
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Every cap is fixed in transparent code — AI explains your choices, never invents numbers
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            100% Auditable · SEBI Reg 16C
          </span>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-3">Time Left</th>
                <th className="py-3 px-3 text-center">Max Equity</th>
                <th className="py-3 px-3 text-center">Debt Range</th>
                <th className="py-3 px-3 text-center">Liquid Floor</th>
                <th className="py-3 pl-3">Governance Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ALLOCATION_RULE_TABLE.map((band) => {
                const isActive = band.id === feasibility.activeRuleBand.id;
                const isLock = band.maxEquityCap === 0;
                return (
                  <tr
                    key={band.id}
                    className={isActive ? 'bg-emerald-50/70 font-semibold text-slate-900' : 'text-slate-700'}
                  >
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{band.rangeLabel}</span>
                        {isActive && (
                          <span className="rounded-full bg-[#00D09C] px-2 py-0.5 text-[9px] font-extrabold text-white">
                            ACTIVE
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center font-mono font-bold">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] ${isLock ? 'bg-rose-100 text-rose-800' : 'bg-indigo-50 text-indigo-800'}`}>
                        {isLock ? '0% LOCK' : `${band.maxEquityCap}%`}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-mono">{band.debtRangeLabel}</td>
                    <td className="py-3 px-3 text-center font-mono">{band.liquidFloor}%</td>
                    <td className="py-3 pl-3">{isHi ? band.hardRuleHinglish : band.hardRule}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI vs FIXED RULES + UNIT ECONOMICS + CROSS-BROKER CONTEXT */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-7 space-y-5">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-blue-600" />
            <h3 className="text-base font-extrabold text-slate-900">
              AI vs. Fixed Rules &amp; 10M-User Unit Economics
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4">
              <div className="text-xs font-extrabold text-emerald-900">Fixed Code (Zero LLM Math)</div>
              <ul className="mt-2.5 space-y-2 text-xs text-slate-700">
                <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" /><span>Inflation, Funding Ratio &amp; 3-Lever Math</span></li>
                <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" /><span>Ruleset v2.4 caps &amp; ≤6m Hard Lock</span></li>
                <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" /><span>Income-aware tax slabs &amp; 10Y backtests</span></li>
              </ul>
            </div>

            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4">
              <div className="text-xs font-extrabold text-indigo-900">Bounded AI (Explain &amp; Guide)</div>
              <ul className="mt-2.5 space-y-2 text-xs text-slate-700">
                <li className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" /><span>20+ Indian language &amp; voice goal parsing</span></li>
                <li className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" /><span>Plain-English / Hinglish shock explainers</span></li>
                <li className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" /><span>Refuses reckless WhatsApp / F&amp;O tips</span></li>
              </ul>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 p-4 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300">
                <Coins className="h-4 w-4 text-[#00D09C]" />
                Tiered Batched AI Cost (10M+ Users)
              </div>
              <span className="rounded-full bg-emerald-500/20 px-3 py-0.5 font-mono text-xs font-bold text-emerald-300">
                ₹0.60 – ₹1.50 / user / mo
              </span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
              <div className="rounded-xl bg-white/5 p-3">
                <div className="text-[11px] text-slate-400">Per-User 5-Agent LLM</div>
                <div className="mt-0.5 font-mono font-bold text-rose-400 line-through">~₹170 / mo</div>
              </div>
              <div className="rounded-xl bg-white/10 p-3 ring-1 ring-emerald-400/40">
                <div className="text-[11px] text-emerald-300">Shared Daily Lenses</div>
                <div className="mt-0.5 font-mono font-bold text-white">₹0.60 – ₹1.50 / mo</div>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <div className="text-[11px] text-slate-400">10M Monthly Compute*</div>
                <div className="mt-0.5 font-mono font-bold text-slate-100">₹60L – ₹1.5 Cr</div>
              </div>
            </div>
          </div>
        </div>

        {/* Cross-Broker Context (5 cols) */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Link2 className="h-4 w-4 text-[#00B386]" />
                <h3 className="text-base font-extrabold text-slate-900">Cross-Broker Context</h3>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                Read-Only AA
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Fixes Groww GR-1&apos;s single-broker blind spot. Gracefully degrades if unlinked.
            </p>

            <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
              <div>
                <div className="text-xs font-bold text-slate-900">External Accounts (Optional)</div>
                <div className="text-[11px] text-slate-500">Zerodha · INDmoney · EPF · Bank</div>
              </div>
              <button
                type="button"
                onClick={toggleExternalLink}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  profile.externalHoldings.linked
                    ? 'bg-[#00D09C] text-white'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {profile.externalHoldings.linked ? 'Linked ✓' : 'Link Read-Only'}
              </button>
            </div>

            {profile.externalHoldings.linked ? (
              <div className="mt-3 space-y-2.5">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-100">
                    <div className="text-[10px] text-slate-500">Zerodha Equity</div>
                    <div className="font-mono font-bold text-slate-900">{formatINR(profile.externalHoldings.zerodhaEquity)}</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-100">
                    <div className="text-[10px] text-slate-500">INDmoney MFs</div>
                    <div className="font-mono font-bold text-slate-900">{formatINR(profile.externalHoldings.indmoneyMf)}</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-100">
                    <div className="text-[10px] text-slate-500">EPF / PPF</div>
                    <div className="font-mono font-bold text-slate-900">{formatINR(profile.externalHoldings.epfPpf)}</div>
                  </div>
                  <div className="rounded-xl bg-emerald-50 p-2.5 border border-emerald-100">
                    <div className="text-[10px] text-emerald-700">Emergency (Locked)</div>
                    <div className="font-mono font-bold text-emerald-900">{formatINR(profile.externalHoldings.bankEmergency)}</div>
                  </div>
                </div>
                {feasibility.crossBrokerInsight.overlapWarning && (
                  <div className="rounded-xl bg-amber-50 p-3 text-[11px] text-amber-900 border border-amber-200">
                    {feasibility.crossBrokerInsight.overlapWarning}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-3.5 text-xs text-slate-500">
                No external broker linked yet — engine runs seamlessly using {profile.name}&apos;s Groww goal profile alone.
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-[11px] text-emerald-900">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
              <span>{feasibility.crossBrokerInsight.emergencyRingFenceNote}</span>
            </div>
            <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600">
              <Scale className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>{isHi ? feasibility.friction.taxExplanationHinglish : feasibility.friction.taxExplanation}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AssetRow: React.FC<{
  color: string;
  label: string;
  pct: number;
  rupees: number;
  note: string;
}> = ({ color, label, pct, rupees, note }) => (
  <div className="flex items-center justify-between gap-2 text-xs">
    <div className="flex items-start gap-2.5">
      <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${color}`} />
      <div>
        <div className="font-bold text-slate-800">{label}</div>
        <div className="text-[11px] text-slate-400">{note}</div>
      </div>
    </div>
    <div className="text-right font-mono">
      <div className="text-sm font-extrabold text-slate-900">{pct}%</div>
      <div className="text-[10px] text-slate-400">{formatINR(rupees)}</div>
    </div>
  </div>
);
