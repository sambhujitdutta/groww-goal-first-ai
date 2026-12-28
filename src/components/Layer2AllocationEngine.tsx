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
      {/* Header Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-emerald-50 p-5 shadow-xs">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              LAYER 2 · EXPLAINABILITY &amp; ENGINE
            </span>
            <span className="font-mono text-xs font-semibold text-slate-600">
              {RULESET_VERSION}
            </span>
          </div>
          <h2 className="mt-1.5 text-xl font-extrabold text-slate-900">
            {isHi
              ? 'Allocation Engine & Dynamic Glide-Path Blueprint'
              : 'Deterministic Allocation Engine & Dynamic Glide-Path'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            {isHi
              ? 'Asset-class level allocation (koi stock/fund tip nahi) — aakhri 6 mahine mein automatic 0% Equity Hard Lock.'
              : 'Asset-class level governance (no stock/fund tips) — automatically tapers risk into Debt/Liquid as your deadline approaches.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdateProfile({ equityOptIn: !profile.equityOptIn })}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              profile.equityOptIn
                ? 'bg-indigo-600 text-white shadow-xs hover:bg-indigo-700'
                : 'bg-white text-slate-800 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {profile.equityOptIn ? 'Viewing: Optional 20% Equity Glide Path' : 'Compare: Preview Optional 20% Equity Glide Path'}
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('scenario_sim')}
            className="flex items-center gap-1 rounded-xl bg-[#00D09C] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#00b88a] transition"
          >
            Test 6 Shocks <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Current Split Visual Bar + Dynamic Glide Path Stacked Area Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Asset-Class Split Breakdown (4 cols) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4">
          <h3 className="text-sm font-extrabold text-slate-900">
            Starting Asset-Class Mix ({profile.horizonMonths}m Left)
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Active Band: <strong className="text-slate-800">{feasibility.activeRuleBand.rangeLabel}</strong> · Max Equity Cap:{' '}
            <strong className="text-indigo-700">{feasibility.activeRuleBand.maxEquityCap}%</strong>
          </p>

          {/* Stacked Bar */}
          <div className="mt-4 flex h-5 w-full overflow-hidden rounded-full bg-slate-100">
            {split.savings > 0 && (
              <div
                style={{ width: `${split.savings}%` }}
                className="bg-sky-500 transition-all"
                title={`Savings / Liquid: ${split.savings}%`}
              />
            )}
            {split.debt > 0 && (
              <div
                style={{ width: `${split.debt}%` }}
                className="bg-[#00D09C] transition-all"
                title={`Short-Duration Debt MF: ${split.debt}%`}
              />
            )}
            {split.equity > 0 && (
              <div
                style={{ width: `${split.equity}%` }}
                className="bg-indigo-600 transition-all"
                title={`Large-Cap Index Equity: ${split.equity}%`}
              />
            )}
            {split.gold > 0 && (
              <div
                style={{ width: `${split.gold}%` }}
                className="bg-amber-400 transition-all"
                title={`Gold Hedge: ${split.gold}%`}
              />
            )}
          </div>

          <div className="mt-4 space-y-2.5">
            <AssetRow
              color="bg-sky-500"
              label="Savings / Liquid & Overnight MF"
              pct={split.savings}
              rupees={Math.round((profile.currentSavings * split.savings) / 100)}
              note="Instant redemption floor (3%–6%)"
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
              label="Large-Cap Equity MF (Opt-In Only)"
              pct={split.equity}
              rupees={Math.round((profile.currentSavings * split.equity) / 100)}
              note="Market-dependent; auto-locks to 0% at ≤6m"
            />
            <AssetRow
              color="bg-amber-400"
              label="Gold ETF Hedge (25–36m only)"
              pct={split.gold}
              rupees={Math.round((profile.currentSavings * split.gold) / 100)}
              note="Optional inflation buffer for longer goals"
            />
          </div>

          {/* No Forced Sell-After-Dip Rule Box */}
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11px] leading-relaxed text-amber-900">
            <div className="flex items-center gap-1.5 font-extrabold">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              CRITICAL &quot;NO FORCED SELL-AFTER-DIP&quot; RULE
            </div>
            <p className="mt-1">
              If equity drops &gt;10% within 9 months of deadline, the engine{' '}
              <strong>NEVER auto-sells at the bottom</strong>. Instead, it replays your{' '}
              <strong>Pre-Committed Dip Playbook</strong> and routes 100% of new SIPs to Liquid/Debt.
            </p>
          </div>
        </div>

        {/* Dynamic Glide-Path Area Chart (8 cols) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                {profile.horizonMonths}-Month Dynamic Glide-Path &amp; Goal Protection Lock Zone
              </h3>
              <p className="text-xs text-slate-500">
                Allocation shifts automatically every 6 months — shaded rose zone highlights the{' '}
                <strong className="text-rose-700">Final 6-Month Hard Lock (0% Equity)</strong>
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200">
              <Lock className="h-3 w-3" />
              Hard Lock: M{lockStartMonth}–M{profile.horizonMonths}
            </span>
          </div>

          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={feasibility.glidePath} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis unit="%" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  formatter={(value: unknown, name: unknown) => [`${value}%`, String(name)]}
                  contentStyle={{
                    borderRadius: 12,
                    borderColor: '#e2e8f0',
                    fontSize: 12,
                  }}
                />
                <ReferenceArea
                  x1={`M${lockStartMonth}`}
                  x2={`M${profile.horizonMonths}`}
                  fill="#ffe4e6"
                  fillOpacity={0.45}
                  label={{
                    value: '0% EQUITY LOCK',
                    position: 'insideTop',
                    fill: '#be123c',
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                />
                <Area
                  type="stepAfter"
                  dataKey="savingsPct"
                  stackId="1"
                  stroke="#0ea5e9"
                  fill="#38bdf8"
                  fillOpacity={0.75}
                  name="Savings / Liquid"
                />
                <Area
                  type="stepAfter"
                  dataKey="debtPct"
                  stackId="1"
                  stroke="#00b386"
                  fill="#00d09c"
                  fillOpacity={0.78}
                  name="Debt MF"
                />
                <Area
                  type="stepAfter"
                  dataKey="equityPct"
                  stackId="1"
                  stroke="#4f46e5"
                  fill="#6366f1"
                  fillOpacity={0.8}
                  name="Optional Equity MF"
                />
                <Area
                  type="stepAfter"
                  dataKey="goldPct"
                  stackId="1"
                  stroke="#d97706"
                  fill="#fbbf24"
                  fillOpacity={0.8}
                  name="Gold ETF"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* VISIBLE DETERMINISTIC RULE TABLE (RULESET v2.4) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Explicit Deterministic Rule Table ({RULESET_VERSION})
            </h3>
            <p className="text-xs text-slate-500">
              Governed jointly by <strong>Months Remaining</strong> AND <strong>Funded Ratio</strong> — zero black-box LLM guessing
            </p>
          </div>
          <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
            100% Auditable · SEBI Reg 16C Compliant
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5 rounded-tl-lg">Months to Goal</th>
                <th className="px-3 py-2.5 text-center">Max Equity Cap</th>
                <th className="px-3 py-2.5 text-center">Debt MF Range</th>
                <th className="px-3 py-2.5 text-center">Savings / Liquid Floor</th>
                <th className="px-3 py-2.5 rounded-tr-lg">Hard Governance Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ALLOCATION_RULE_TABLE.map((band) => {
                const isActive = band.id === feasibility.activeRuleBand.id;
                const isLock = band.maxEquityCap === 0;
                return (
                  <tr
                    key={band.id}
                    className={
                      isActive
                        ? 'bg-emerald-50/70 font-semibold text-slate-900'
                        : isLock
                          ? 'bg-rose-50/35 text-slate-700'
                          : 'text-slate-700'
                    }
                  >
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{band.rangeLabel}</span>
                        {isActive && (
                          <span className="rounded bg-[#00D09C] px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                            ACTIVE NOW
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono font-bold">
                      <span
                        className={`rounded-md px-2 py-0.5 ${
                          isLock
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-indigo-50 text-indigo-800'
                        }`}
                      >
                        {isLock ? '0% (HARD LOCK)' : `${band.maxEquityCap}%`}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono">{band.debtRangeLabel}</td>
                    <td className="px-3 py-2.5 text-center font-mono">{band.liquidFloor}%</td>
                    <td className="px-3 py-2.5">{isHi ? band.hardRuleHinglish : band.hardRule}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI vs FIXED RULES INSPECTOR + UNIT ECONOMICS + CROSS-BROKER AWARENESS */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* AI vs Fixed Rules + Unit Economics (7 cols) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-extrabold text-slate-900">
              AI vs. Fixed Rules Transparency &amp; 10M-User Unit Economics
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-800">
                100% Deterministic Fixed Rules (Zero LLM Math)
              </div>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Inflation compounding, Funding Ratio &amp; 3-Lever Solver</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Ruleset v2.4 equity caps &amp; ≤6m Hard Protection Lock</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Income-aware tax slabs, exit loads &amp; 10Y NSE backtests</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>5-Point AI Kill-Switches &amp; SEBI Reg 16C Audit Logging</span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-indigo-800">
                Bounded AI Layer (Personalize &amp; Explain Only)
              </div>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                <li className="flex items-start gap-1.5">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                  <span>Parse natural-language / voice goals in 20+ Indian languages</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                  <span>Translate deterministic rupee impacts into Hinglish/regional nudges</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                  <span>Daily shared-batch macro/news synthesis + Bear Rebuttal framing</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                  <span>Fact-check &amp; refuse reckless WhatsApp / finfluencer prompts</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Tiered Batched AI Unit Economics Card */}
          <div className="rounded-xl bg-slate-900 p-4 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Coins className="h-4 w-4 text-[#00D09C]" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                  Tiered Batched AI Cost Model (10M+ Scale)
                </span>
              </div>
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300">
                ₹0.60 – ₹1.50 / active user / month
              </span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2.5 text-[11px] sm:grid-cols-3">
              <div className="rounded-lg bg-white/5 p-2.5">
                <div className="text-slate-400">Naive Per-User 5-Agent LLM</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-rose-400 line-through">
                  ~₹170 / user / mo
                </div>
                <div className="text-slate-400">₹170 Cr/mo at 10M (Unviable)</div>
              </div>
              <div className="rounded-lg bg-white/10 p-2.5 ring-1 ring-emerald-400/40">
                <div className="text-emerald-300">Shared Daily Lenses + Rules</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-white">
                  ₹0.60 – ₹1.50 / user / mo
                </div>
                <div className="text-slate-300">~₹60L – ₹1.5 Cr/mo at 10M*</div>
              </div>
              <div className="rounded-lg bg-white/5 p-2.5">
                <div className="text-slate-400">How It Scales</div>
                <div className="mt-0.5 text-slate-200">
                  Market/news lenses run 1× daily platform-wide; 90% math in free local/server rules; small-model cached nudges.
                </div>
              </div>
            </div>
            <p className="mt-2 text-[10px] text-slate-400">
              *Compute/inference cost excluding institutional exchange market-data license fees.
            </p>
          </div>
        </div>

        {/* Cross-Broker & Emergency Fund Awareness Panel (5 cols) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Link2 className="h-4 w-4 text-[#00B386]" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  Cross-Broker &amp; Emergency Context
                </h3>
              </div>
              <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
                Read-Only AA / MCP Pattern
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Fixes Groww GR-1&apos;s single-broker blind spot (synthesizing{' '}
              <code className="text-[11px]">Sparker0i/indian-stock-mcp-agent</code>). Gracefully degrades if unlinked.
            </p>

            <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div>
                <div className="text-xs font-bold text-slate-900">
                  Simulate External Read-Only Link
                </div>
                <div className="text-[11px] text-slate-500">
                  Zerodha + INDmoney + EPF/PPF + Bank Emergency Fund
                </div>
              </div>
              <button
                type="button"
                onClick={toggleExternalLink}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  profile.externalHoldings.linked
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {profile.externalHoldings.linked ? 'Linked ✓' : 'Link Read-Only'}
              </button>
            </div>

            {profile.externalHoldings.linked ? (
              <div className="mt-3 space-y-2">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-slate-50 p-2.5 ring-1 ring-slate-200">
                    <div className="text-[10px] font-semibold text-slate-500">Zerodha Equity</div>
                    <div className="font-mono font-bold text-slate-900">
                      {formatINR(profile.externalHoldings.zerodhaEquity)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5 ring-1 ring-slate-200">
                    <div className="text-[10px] font-semibold text-slate-500">INDmoney MFs</div>
                    <div className="font-mono font-bold text-slate-900">
                      {formatINR(profile.externalHoldings.indmoneyMf)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5 ring-1 ring-slate-200">
                    <div className="text-[10px] font-semibold text-slate-500">EPF / PPF Long-Term</div>
                    <div className="font-mono font-bold text-slate-900">
                      {formatINR(profile.externalHoldings.epfPpf)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-emerald-50 p-2.5 ring-1 ring-emerald-200">
                    <div className="text-[10px] font-semibold text-emerald-700">Bank Emergency (Locked)</div>
                    <div className="font-mono font-bold text-emerald-900">
                      {formatINR(profile.externalHoldings.bankEmergency)}
                    </div>
                  </div>
                </div>
                {feasibility.crossBrokerInsight.overlapWarning && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-900">
                    <strong>Overlap Insight:</strong> {feasibility.crossBrokerInsight.overlapWarning}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3 text-[11px] text-slate-600">
                <strong>Graceful Degradation Active:</strong> No external accounts linked. Engine runs cleanly using only {profile.name}&apos;s Groww goal inputs and self-declared emergency fund status — zero friction to onboard.
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-[11px] text-emerald-900 ring-1 ring-emerald-200">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
              <span>{feasibility.crossBrokerInsight.emergencyRingFenceNote}</span>
            </div>
            <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-700 ring-1 ring-slate-200">
              <Scale className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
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
    <div className="flex items-start gap-2">
      <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${color}`} />
      <div>
        <div className="font-bold text-slate-800">{label}</div>
        <div className="text-[10px] text-slate-500">{note}</div>
      </div>
    </div>
    <div className="text-right font-mono">
      <div className="font-extrabold text-slate-900">{pct}%</div>
      <div className="text-[10px] text-slate-500">{formatINR(rupees)}</div>
    </div>
  </div>
);
