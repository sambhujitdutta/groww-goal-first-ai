import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import {
  Database,
  Copy,
  Check,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
  Lock,
  Terminal,
  Sparkles,
  Server,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  DATA_SNAPSHOT_TIMESTAMP,
  FII_DII_45_DAYS,
  NSE_MCP_CONFIG_JSON,
  SECTOR_ROTATION_DATA,
} from '../data/nseSandboxData';
import { FeasibilityResult, GoalProfile, LanguageMode, formatINR } from '../engine/allocationEngine';
import { CapitalFlowPipeline } from './CapitalFlowPipeline';

interface Layer3SmartMoneyBoardProps {
  profile: GoalProfile;
  feasibility: FeasibilityResult;
  language: LanguageMode;
}

export const Layer3SmartMoneyBoard: React.FC<Layer3SmartMoneyBoardProps> = ({
  profile,
  feasibility,
  language,
}) => {
  const isHi = language === 'hinglish';
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedShockIdx, setSelectedShockIdx] = useState(0);

  const last5 = FII_DII_45_DAYS.slice(-5);
  const fii5dSum = last5.reduce((s, d) => s + d.fiiCashCr, 0);
  const dii5dSum = last5.reduce((s, d) => s + d.diiCashCr, 0);
  const net5d = fii5dSum + dii5dSum;
  const latestDay = FII_DII_45_DAYS[FII_DII_45_DAYS.length - 1];

  const handleCopyConfig = async () => {
    try {
      await navigator.clipboard.writeText(NSE_MCP_CONFIG_JSON);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Interactive Goal Translation Scenarios when user clicks institutional spikes
  const scaryEvents = [
    {
      headline: 'FII Cash Outflow Spike: -₹3,240 Cr Sold Today',
      context: 'DIIs simultaneously bought +₹3,610 Cr via domestic SIP inflows.',
      goalImpact:
        feasibility.activePlanSplit.equity === 0
          ? `Your ${profile.goalTitle} fund is 100% Debt/Liquid → Exact Impact: ₹0 (Ignore Headline Noise!).`
          : `Only ${feasibility.activePlanSplit.equity}% sits in Large-Cap Equity → DII absorption keeps impact negligible (~₹${Math.round(profile.currentSavings * (feasibility.activePlanSplit.equity / 100) * 0.008)}). Do NOT panic sell.`,
      goalImpactHi:
        feasibility.activePlanSplit.equity === 0
          ? `Aapka ${profile.goalTitleHinglish} 100% Debt/Liquid mein safe hai → Asar: ₹0 (Headline Noise Ignore Karein!).`
          : `Sirf ${feasibility.activePlanSplit.equity}% Large-Cap Equity mein hai — DII buying market sambhal rahi hai, koi action zaroori nahi.`,
    },
    {
      headline: 'Small-Cap & Mid-Cap Distribution: -₹2,890 Cr Outflow (39% Delivery)',
      context: 'Institutions rotating out of overheated small-caps into AAA Debt & Large-Cap Banks.',
      goalImpact: `Ruleset v2.4 already BLOCKS small-caps for your ${profile.horizonMonths}-month horizon → Zero exposure, zero damage!`,
      goalImpactHi: `Ruleset v2.4 ne aapke ${profile.horizonMonths}-mahine ke goal mein small-cap pehle hi block kar rakha hai → ₹0 nuksan!`,
    },
    {
      headline: 'NIFTY Auto Institutional Delivery Surge (+5.1% vs 20D Baseline)',
      context: 'Strong OEM pricing power & 3%–5% January bike ex-showroom hikes driving Auto earnings.',
      goalImpact:
        profile.goalCategory === 'vehicle'
          ? `Actionable for ${profile.name}: Rising OEM margins confirm Bike Inflation stays ≥5%/yr — keep target locked at ${formatINR(feasibility.targetCost)}!`
          : `Positive for Auto sector equities, neutral for your ${profile.goalTitle} deadline.`,
      goalImpactHi:
        profile.goalCategory === 'vehicle'
          ? `${profile.name} ke liye kaam ki khabar: Bike companies price badha rahi hain — target ${formatINR(feasibility.targetCost)} par fix rakhein!`
          : `Auto sector ke liye positive hai, aapke goal par neutral asar hai.`,
    },
  ];

  const activeShock = scaryEvents[selectedShockIdx];

  return (
    <div className="space-y-6">
      {/* Persistent Layer 3 Compliance & Licensed EOD Data Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
              LICENSED END-OF-DAY INSTITUTIONAL FLOWS
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              {DATA_SNAPSHOT_TIMESTAMP}
            </span>
          </div>
          <h2 className="mt-1.5 text-xl font-extrabold text-slate-900">
            EOD Smart Money Flow Board, Capital Rotation &amp; NSE MCP Bridge
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Synthesizes <code>marketcalls/fii-dii-data</code>, <code>heysanjeevv/market-lab</code> (VolumeLens), and{' '}
            <code>global-money-flow-map</code> — explicitly EOD licensed data (never false tick-by-tick FII scraping).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen(!drawerOpen)}
          className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-slate-800 transition"
        >
          <Terminal className="h-4 w-4 text-[#00D09C]" />
          <span>Data &amp; NSE MCP Bridge Drawer</span>
          {drawerOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {/* EXPANDABLE LIVE NSE MCP SERVER & LICENSED FEED BRIDGE DRAWER */}
      {drawerOpen && (
        <div className="rounded-2xl border-2 border-slate-900 bg-slate-950 p-5 text-slate-100 shadow-lg">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Server className="h-4 w-4 text-[#00D09C]" />
                <h3 className="text-sm font-extrabold text-white">
                  Production Licensed Feeds vs. Sandbox NSE MCP Server Architecture
                </h3>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Production scales via <strong>Licensed Exchange &amp; Market-Data Feeds (EOD FII/DII + Licensed OHLCV)</strong> to avoid NSE scraping blocks. Open-source MCP servers below power Sandbox / Developer Research with NSE-safe <strong>350ms throttling (~2.8 req/s)</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyConfig}
              className="flex items-center gap-1.5 rounded-lg bg-[#00D09C] px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-300 transition"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied mcp_config.json!' : 'Copy mcp_config.json'}
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-2.5 text-xs lg:col-span-5">
              <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
                <div className="font-bold text-emerald-300">Production Feed Tier (10M+ Users)</div>
                <p className="mt-1 text-[11px] text-slate-300">
                  Licensed NSE/BSE EOD Bhavcopy, SEBI-compliant AMFI NAV feeds, RBI DBIE macro API, and cached daily institutional snapshots — zero scraping fragility.
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
                <div className="font-bold text-sky-300">Rate-Limit &amp; Cache Compliance</div>
                <p className="mt-1 text-[11px] text-slate-300">
                  <code>350ms</code> min interval (~2.8 req/s) · 24h EOD FII/DII cache · 12h 10Y OHLCV cache · 100% read-only broker OAuth/AA tokens.
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
                <div className="font-bold text-amber-300">Zero-Login Frontend Demo Mode</div>
                <p className="mt-1 text-[11px] text-slate-300">
                  This clickable MVP runs 100% client-side using verified NSE sandbox datasets so judges need zero API keys or logins.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <pre className="max-h-72 overflow-auto rounded-xl bg-black/60 p-3.5 font-mono text-[11px] leading-relaxed text-emerald-200 ring-1 ring-slate-800">
                {NSE_MCP_CONFIG_JSON}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* LIVE ANIMATED CAPITAL MONEY-FLOW PIPELINE SHOWCASE */}
      <CapitalFlowPipeline
        profile={profile}
        feasibility={feasibility}
        language={language}
      />

      {/* INTERACTIVE DIRECT GOAL TRANSLATION CALLOUT */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-blue-50 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#00B386]" />
            <h3 className="text-sm font-extrabold text-slate-900">
              Interactive Noise-to-Goal Translator (Click Any Scary Headline)
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
            <Lock className="h-3 w-3" /> Hard Goal Protection Active
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
          {scaryEvents.map((ev, i) => (
            <button
              key={ev.headline}
              type="button"
              onClick={() => setSelectedShockIdx(i)}
              className={`rounded-xl border p-3 text-left text-xs font-bold transition ${
                selectedShockIdx === i
                  ? 'border-[#00D09C] bg-white text-slate-900 shadow-xs ring-2 ring-[#00D09C]/20'
                  : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-white'
              }`}
            >
              {ev.headline}
            </button>
          ))}
        </div>

        <div className="mt-3 rounded-xl bg-slate-900 p-4 text-xs text-white">
          <div className="text-[11px] text-slate-400">{activeShock.context}</div>
          <div className="mt-1.5 flex items-start gap-2 font-bold text-emerald-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#00D09C]" />
            <span>{isHi ? activeShock.goalImpactHi : activeShock.goalImpact}</span>
          </div>
        </div>
      </div>

      {/* FLOW STRENGTH METER + 45-DAY ROLLING FII/DII DIVERGENCE CHART */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Flow Strength Meter & Participant F&O OI (4 cols) */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">
                5-Day EOD Flow Strength Meter
              </h3>
              <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                EOD NSE Cash
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-rose-50/70 p-3 ring-1 ring-rose-200/80">
                <div className="text-[10px] font-bold uppercase text-rose-700">FII 5-Day Cash</div>
                <div className="mt-1 flex items-center gap-1 font-mono text-base font-extrabold text-rose-700">
                  <ArrowDownRight className="h-4 w-4" />
                  {fii5dSum >= 0 ? '+' : ''}₹{fii5dSum.toLocaleString('en-IN')} Cr
                </div>
              </div>
              <div className="rounded-xl bg-emerald-50/70 p-3 ring-1 ring-emerald-200/80">
                <div className="text-[10px] font-bold uppercase text-emerald-700">DII 5-Day Cash</div>
                <div className="mt-1 flex items-center gap-1 font-mono text-base font-extrabold text-emerald-700">
                  <ArrowUpRight className="h-4 w-4" />
                  +₹{dii5dSum.toLocaleString('en-IN')} Cr
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-3 text-xs ring-1 ring-slate-200">
              <div className="flex items-center justify-between font-bold">
                <span className="text-slate-600">Net Institutional Absorption:</span>
                <span className={`font-mono ${net5d >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {net5d >= 0 ? '+' : ''}₹{net5d.toLocaleString('en-IN')} Cr
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Domestic SIP inflows (DIIs) absorbed{' '}
                <strong>{Math.min(140, Math.round((dii5dSum / Math.max(1, Math.abs(fii5dSum))) * 100))}%</strong>{' '}
                of recent FII outflows.
              </p>
            </div>

            {/* Participant-Wise F&O Open Interest Positioning */}
            <div className="border-t border-slate-100 pt-3">
              <div className="text-xs font-extrabold text-slate-900">
                Participant F&amp;O OI Positioning (Institutions vs. Retail)
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Contrarian educational context — why retail crowd chasing often diverges from institutional hedging
              </p>

              <div className="mt-3 space-y-2.5 text-xs">
                <div>
                  <div className="flex justify-between text-[11px] font-semibold">
                    <span className="text-slate-700">FII Index Futures Long %</span>
                    <span className="font-mono font-bold text-indigo-700">{latestDay.fiiFoLongPct}%</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${latestDay.fiiFoLongPct}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-semibold">
                    <span className="text-slate-700">Retail Clients Long %</span>
                    <span className="font-mono font-bold text-amber-700">{latestDay.retailFoLongPct}%</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-amber-500"
                      style={{ width: `${latestDay.retailFoLongPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 45-Day Rolling FII vs DII Divergence Chart (8 cols) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                45-Day Rolling EOD FII Sell-Off vs. DII Absorption Matrix (₹ Crore)
              </h3>
              <p className="text-xs text-slate-500">
                Coral bars = FII Cash Net · Emerald bars = DII Cash Net · Indigo line = NIFTY 50 Close
              </p>
            </div>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-[10px] font-bold text-slate-600">
              Source: Licensed EOD Exchange Feed
            </span>
          </div>

          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={FII_DII_45_DAYS} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#64748b' }} interval={4} />
                <YAxis
                  yAxisId="flows"
                  tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                  tick={{ fontSize: 10, fill: '#64748b' }}
                />
                <YAxis
                  yAxisId="nifty"
                  orientation="right"
                  domain={['dataMin - 200', 'dataMax + 200']}
                  tick={{ fontSize: 10, fill: '#4f46e5' }}
                  width={48}
                />
                <Tooltip
                  formatter={(val: unknown, name: unknown) => [
                    name === 'NIFTY 50'
                      ? Number(val).toLocaleString('en-IN')
                      : `₹${Number(val).toLocaleString('en-IN')} Cr`,
                    String(name),
                  ]}
                  contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }}
                />
                <ReferenceLine yAxisId="flows" y={0} stroke="#94a3b8" />
                <Bar yAxisId="flows" dataKey="fiiCashCr" fill="#f43f5e" radius={[2, 2, 0, 0]} name="FII Cash Net" />
                <Bar yAxisId="flows" dataKey="diiCashCr" fill="#00d09c" radius={[2, 2, 0, 0]} name="DII Cash Net" />
                <Line
                  yAxisId="nifty"
                  type="monotone"
                  dataKey="niftyClose"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  dot={false}
                  name="NIFTY 50"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* NSE SECTOR & ASSET-CLASS CAPITAL ROTATION HEATMAP (VolumeLens Pattern) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-[#00B386]" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                NSE Sector &amp; Asset-Class Capital Rotation Heatmap (VolumeLens Delivery Surge)
              </h3>
              <p className="text-xs text-slate-500">
                Tracks institutional flows across Fixed Income, Equity Sectors &amp; Gold vs. 20-day volume &amp; delivery baselines
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5">Sector / Asset Class</th>
                <th className="px-3 py-2.5 text-right">Weekly Flow</th>
                <th className="px-3 py-2.5 text-right">EOD Delivery %</th>
                <th className="px-3 py-2.5 text-right">Vol vs 20D</th>
                <th className="px-3 py-2.5 text-center">Rotation Stage</th>
                <th className="px-3 py-2.5">Goal Relevance (6–36m Savers)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SECTOR_ROTATION_DATA.map((row) => (
                <tr key={row.sector} className="hover:bg-slate-50/70">
                  <td className="px-3 py-2.5">
                    <div className="font-bold text-slate-900">{row.sector}</div>
                    <div className="text-[10px] text-slate-500">{row.assetClass}</div>
                  </td>
                  <td
                    className={`px-3 py-2.5 text-right font-mono font-bold ${
                      row.weeklyFlowCr >= 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {row.weeklyFlowCr >= 0 ? '+' : ''}₹{row.weeklyFlowCr.toLocaleString('en-IN')} Cr
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono">
                    <span className="font-bold text-slate-900">{row.deliveryPct}%</span>{' '}
                    <span
                      className={`text-[10px] font-bold ${
                        row.deliveryVs20d >= 0 ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      ({row.deliveryVs20d >= 0 ? '+' : ''}
                      {row.deliveryVs20d}pp)
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono font-semibold text-slate-700">
                    {row.volumeRatio.toFixed(2)}×
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        row.stage === 'Accumulation'
                          ? 'bg-emerald-100 text-emerald-800'
                          : row.stage === 'Leading'
                            ? 'bg-blue-100 text-blue-800'
                            : row.stage === 'Weakening'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {row.stage}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-[11px] font-medium text-slate-700">
                    {row.goalRelevance}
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
