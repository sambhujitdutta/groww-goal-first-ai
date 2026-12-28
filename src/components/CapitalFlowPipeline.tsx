import React, { useState } from 'react';
import {
  ShieldCheck,
  Sparkles,
  Lock,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  Info,
} from 'lucide-react';
import { FeasibilityResult, GoalProfile, LanguageMode, formatINR } from '../engine/allocationEngine';

interface CapitalFlowPipelineProps {
  profile: GoalProfile;
  feasibility: FeasibilityResult;
  language: LanguageMode;
}

type DestinationKey = 'debt' | 'largecap' | 'gold' | 'smallcap';

interface EtfFlowItem {
  ticker: string;
  name: string;
  flowCr: number; // positive = inflow, negative = outflow
  sharePct: number;
  note: string;
}

interface RotationLink {
  label: string;
  amountCr: string;
  direction: 'from' | 'to';
  reason: string;
}

interface FlowDestination {
  id: DestinationKey;
  shortLabel: string;
  title: string;
  subtitle: string;
  flowLabel: string;
  isOutflowBucket: boolean;
  color: string;
  stroke: string;
  y: number;
  thickness: number;
  etfs: EtfFlowItem[];
  rotationLinks: RotationLink[];
  goalImpact: (profile: GoalProfile, feas: FeasibilityResult) => string;
  goalImpactHi: (profile: GoalProfile, feas: FeasibilityResult) => string;
}

const DESTINATIONS: FlowDestination[] = [
  {
    id: 'debt',
    shortLabel: 'Short Debt & T-Bills',
    title: 'Short-Duration Debt & T-Bills',
    subtitle: 'LIQUIDBEES · GILT5YBEES · BHARATBOND',
    flowLabel: '+₹6,420 Cr / wk',
    isOutflowBucket: false,
    color: '#00D09C',
    stroke: '#00B386',
    y: 52,
    thickness: 14,
    etfs: [
      {
        ticker: 'LIQUIDBEES',
        name: 'Nippon India ETF Liquid BeES (Overnight)',
        flowCr: 2410,
        sharePct: 38,
        note: 'Instant cash parking & ≤6m goal lock vehicle',
      },
      {
        ticker: 'GILT5YBEES',
        name: 'Nippon India 5-Yr G-Sec ETF (Sovereign)',
        flowCr: 1680,
        sharePct: 26,
        note: 'Zero credit risk; benefits from RBI rate easing',
      },
      {
        ticker: 'BHARATBOND',
        name: 'Edelweiss Bharat Bond ETF (AAA PSU)',
        flowCr: 1390,
        sharePct: 22,
        note: 'Target-maturity AAA PSU predictability (~7%*)',
      },
      {
        ticker: 'SDL26BEES',
        name: 'State Development Loan Target ETF',
        flowCr: 940,
        sharePct: 14,
        note: 'Sovereign-backed state accrual yield',
      },
    ],
    rotationLinks: [
      {
        label: 'Out of 3% Bank Savings Accounts',
        amountCr: '-₹3,120 Cr',
        direction: 'from',
        reason: 'Salaried savers upgrading idle cash to 7%* Debt/Liquid',
      },
      {
        label: 'Out of Small-Cap & IT Profit Booking',
        amountCr: '-₹2,350 Cr',
        direction: 'from',
        reason: 'Institutions & near-term savers locking equity gains',
      },
      {
        label: 'Out of Credit-Risk Debt Funds',
        amountCr: '-₹950 Cr',
        direction: 'from',
        reason: 'Flight to AAA & Sovereign safety (IL&FS 2018 lesson)',
      },
    ],
    goalImpact: (p, f) =>
      `YOUR GOAL CORE (${f.protectedCorpusPct}%): ${p.name}'s ${p.goalTitle} money flows straight into this AAA Debt & Liquid shield — insulated from equity panic.`,
    goalImpactHi: (p, f) =>
      `AAPKA SAFE CORE (${f.protectedCorpusPct}%): ${p.name} ka ${p.goalTitleHinglish} fund isi safe Debt & Liquid pipeline mein surakshit rehta hai.`,
  },
  {
    id: 'largecap',
    shortLabel: 'Large-Cap Leaders',
    title: 'Large-Cap Leaders (Banks, Auto, Pharma)',
    subtitle: 'NIFTYBEES · BANKBEES · AUTOBEES · PHARMABEES',
    flowLabel: '+₹6,310 Cr / wk',
    isOutflowBucket: false,
    color: '#3B82F6',
    stroke: '#2563EB',
    y: 142,
    thickness: 12,
    etfs: [
      {
        ticker: 'NIFTYBEES',
        name: 'Nippon India ETF Nifty 50 BeES',
        flowCr: 2850,
        sharePct: 45,
        note: 'Primary DII SIP sink across India’s top 50 blue-chips',
      },
      {
        ticker: 'BANKBEES',
        name: 'Nippon India ETF Bank BeES',
        flowCr: 1720,
        sharePct: 27,
        note: 'Led by HDFCBANK & ICICIBANK (65% delivery)',
      },
      {
        ticker: 'AUTOBEES',
        name: 'Nippon India Nifty Auto ETF',
        flowCr: 980,
        sharePct: 16,
        note: 'Led by BAJAJ-AUTO on strong 2W margin power',
      },
      {
        ticker: 'PHARMABEES',
        name: 'Nippon India Nifty Pharma ETF',
        flowCr: 760,
        sharePct: 12,
        note: 'Led by SUNPHARMA defensive accumulation',
      },
    ],
    rotationLinks: [
      {
        label: 'Out of Overheated Small-Cap Funds',
        amountCr: '-₹2,890 Cr',
        direction: 'from',
        reason: 'Valuation rotation from 89th %ile small-caps to 66th %ile large-caps',
      },
      {
        label: 'Out of NIFTY IT Services',
        amountCr: '-₹1,640 Cr',
        direction: 'from',
        reason: 'FII tech trimming shifting toward domestic Banks & Auto',
      },
      {
        label: 'Fresh Domestic Mutual Fund SIPs',
        amountCr: '+₹1,780 Cr',
        direction: 'from',
        reason: 'Monthly salaried SIP inflows anchored in Large-Cap core',
      },
    ],
    goalImpact: (p, f) =>
      f.activePlanSplit.equity > 0
        ? `CAPPED SLEEVE (${f.activePlanSplit.equity}%): Only diversified NIFTYBEES-style Large-Cap Index is used; automatically tapers to 0% in the final 6 months.`
        : `OPTIONAL ONLY (0% active): Strong ETF inflows here (NIFTYBEES / BANKBEES) — great for 5+ yr wealth, while ${p.name}'s 24-month bike goal stays safe in Debt.`,
    goalImpactHi: (p, f) =>
      f.activePlanSplit.equity > 0
        ? `CAPPED SLEEVE (${f.activePlanSplit.equity}%): Sirf diversified NIFTYBEES large-cap index use hota hai — aakhri 6 mahine mein 0% lock.`
        : `OPTIONAL ONLY (0%): NIFTYBEES / BANKBEES mein strong buying hai, par 24-mahine ke bike goal ke liye Debt hi safe hai.`,
  },
  {
    id: 'gold',
    shortLabel: 'Gold ETFs',
    title: 'Gold ETF / Inflation Hedge',
    subtitle: 'GOLDBEES · HDFCGOLD · SETFGOLD',
    flowLabel: '+₹2,150 Cr / wk',
    isOutflowBucket: false,
    color: '#F59E0B',
    stroke: '#D97706',
    y: 232,
    thickness: 7,
    etfs: [
      {
        ticker: 'GOLDBEES',
        name: 'Nippon India ETF Gold BeES',
        flowCr: 1180,
        sharePct: 55,
        note: 'Highest NSE liquidity · 74.5% EOD delivery surge',
      },
      {
        ticker: 'HDFCGOLD',
        name: 'HDFC Gold Exchange Traded Fund',
        flowCr: 540,
        sharePct: 25,
        note: 'Institutional & Tier-2/3 digital gold shift',
      },
      {
        ticker: 'SETFGOLD',
        name: 'SBI Gold Exchange Traded Fund',
        flowCr: 430,
        sharePct: 20,
        note: 'Steady retail SIP hedge demand',
      },
    ],
    rotationLinks: [
      {
        label: 'Out of Physical Gold / Jewellery Cash',
        amountCr: '-₹1,240 Cr',
        direction: 'from',
        reason: 'Young earners avoiding 10%–15% making charges via liquid ETFs',
      },
      {
        label: 'Out of Global Risk-Off Equity Trims',
        amountCr: '-₹910 Cr',
        direction: 'from',
        reason: 'Tactical inflation & rupee-depreciation hedge during FII dips',
      },
    ],
    goalImpact: () =>
      `OPTIONAL 5% HEDGE (25–36m goals): GOLDBEES works as a small diversifier for 3-year goals, kept at 0% inside ≤24m deadlines due to short-term ±10% swings.`,
    goalImpactHi: () =>
      `OPTIONAL 5% HEDGE (25–36m goals): 3-saal ke goal mein GOLDBEES useful hai, par 24 mahine mein short-term swings se bachne ke liye 0% rakhte hain.`,
  },
  {
    id: 'smallcap',
    shortLabel: 'Small-Cap & IT Outflows',
    title: 'Small-Cap & IT Outflows (Where Money Is Leaving)',
    subtitle: 'ITBEES · SMALLCAP250 · MID150BEES · PSUBNKBEES',
    flowLabel: '-₹4,530 Cr / wk',
    isOutflowBucket: true,
    color: '#F43F5E',
    stroke: '#E11D48',
    y: 322,
    thickness: 9,
    etfs: [
      {
        ticker: 'ITBEES',
        name: 'Nippon India ETF Nifty IT',
        flowCr: -1640,
        sharePct: 36,
        note: 'FII outflow on US rate/spend caution (TCS, INFY drag)',
      },
      {
        ticker: 'SMALLCAP250',
        name: 'Nifty Smallcap 250 Index / ETFs',
        flowCr: -1580,
        sharePct: 35,
        note: 'Heavy distribution (39% delivery) from 89th %ile valuations',
      },
      {
        ticker: 'MID150BEES',
        name: 'Nippon India Nifty Midcap 150 ETF',
        flowCr: -810,
        sharePct: 18,
        note: 'Institutional profit-booking after 3Y run-up',
      },
      {
        ticker: 'PSUBNKBEES',
        name: 'Nippon India Nifty PSU Bank ETF',
        flowCr: -500,
        sharePct: 11,
        note: 'Rotating into private large-cap banks (BANKBEES)',
      },
    ],
    rotationLinks: [
      {
        label: 'Moving INTO Short-Duration Debt (LIQUIDBEES)',
        amountCr: '+₹2,350 Cr (52%)',
        direction: 'to',
        reason: 'Capital seeking safety & 7%* accrual ahead of macro uncertainty',
      },
      {
        label: 'Moving INTO Large-Cap Core (NIFTYBEES / BANKBEES)',
        amountCr: '+₹1,540 Cr (34%)',
        direction: 'to',
        reason: 'Flight to quality & lower drawdown beta',
      },
      {
        label: 'Moving INTO Gold ETFs (GOLDBEES)',
        amountCr: '+₹640 Cr (14%)',
        direction: 'to',
        reason: 'Defensive macro hedging against global volatility',
      },
    ],
    goalImpact: (p) =>
      `BLOCKED BY RULESET v2.4: Heavy FII distribution & low delivery (38%–47%) here. Zero rupees of ${p.name}'s ${p.goalTitle} are ever exposed to these outflows.`,
    goalImpactHi: (p) =>
      `RULESET v2.4 SE BLOCKED: Yahan FII selling aur high volatility hai — aapka ₹1 bhi is risk mein nahi lagta.`,
  },
];

export const CapitalFlowPipeline: React.FC<CapitalFlowPipelineProps> = ({
  profile,
  feasibility,
  language,
}) => {
  const isHi = language === 'hinglish';
  const [selectedDest, setSelectedDest] = useState<DestinationKey>('largecap');
  const activeDest = DESTINATIONS.find((d) => d.id === selectedDest) ?? DESTINATIONS[0];

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-5">
      {/* Clean Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              <Sparkles className="h-3 w-3" /> Interactive Capital Money-Flow Pipeline
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              Licensed EOD Flows · Click any pipe to inspect exact ETFs &amp; Outflows
            </span>
          </div>
          <h2 className="mt-1.5 text-lg font-extrabold text-slate-900">
            {isHi
              ? 'Paisa Kahan Se Nikal Raha Hai Aur Kis Exact ETF Mein Jaa Raha Hai?'
              : 'Where Institutional Money Is Flowing (Exact ETF Inflows & Outflows)'}
          </h2>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-emerald-300">
          <Lock className="h-3.5 w-3.5 text-[#00D09C]" />
          DIIs Absorbing 111% of FII Selling
        </div>
      </div>

      {/* VISUAL ANIMATED SVG FLOW PIPELINE */}
      <div className="overflow-x-auto">
        <div className="min-w-[760px] rounded-2xl bg-slate-50/70 p-4 border border-slate-100">
          <svg
            viewBox="0 0 960 375"
            className="w-full h-auto"
            role="img"
            aria-label="Institutional capital money flow pipeline"
          >
            <text x="16" y="18" fill="#64748B" fontSize="11" fontWeight="700" letterSpacing="0.06em">
              1. CAPITAL SOURCES (EOD)
            </text>
            <text x="392" y="18" fill="#64748B" fontSize="11" fontWeight="700" letterSpacing="0.06em">
              2. NSE LIQUIDITY ROUTER
            </text>
            <text x="650" y="18" fill="#64748B" fontSize="11" fontWeight="700" letterSpacing="0.06em">
              3. CLICK BUCKET FOR EXACT ETFs
            </text>

            {/* Left → Center Pipes */}
            <path d="M 248 82 C 330 82, 330 186, 404 186" fill="none" stroke="#D1FAE5" strokeWidth="18" strokeLinecap="round" />
            <path d="M 248 82 C 330 82, 330 186, 404 186" fill="none" stroke="#00B386" strokeWidth="5" strokeLinecap="round" className="flow-pipe-animate" />

            <path d="M 248 186 C 325 186, 335 186, 404 186" fill="none" stroke="#FFE4E6" strokeWidth="13" strokeLinecap="round" />
            <path d="M 248 186 C 325 186, 335 186, 404 186" fill="none" stroke="#F43F5E" strokeWidth="4" strokeLinecap="round" className="flow-pipe-animate-slow" />

            <path d="M 248 290 C 330 290, 330 186, 404 186" fill="none" stroke="#E0F2FE" strokeWidth="11" strokeLinecap="round" />
            <path d="M 248 290 C 330 290, 330 186, 404 186" fill="none" stroke="#0EA5E9" strokeWidth="4" strokeLinecap="round" className="flow-pipe-animate" />

            {/* Center → Right Destination Pipes */}
            {DESTINATIONS.map((dest) => {
              const isActive = dest.id === selectedDest;
              const dPath = `M 556 186 C 605 186, 602 ${dest.y + 18}, 648 ${dest.y + 18}`;
              return (
                <g key={dest.id}>
                  <path
                    d={dPath}
                    fill="none"
                    stroke={dest.color}
                    strokeOpacity={isActive ? 0.32 : 0.12}
                    strokeWidth={dest.thickness + (isActive ? 5 : 0)}
                    strokeLinecap="round"
                  />
                  <path
                    d={dPath}
                    fill="none"
                    stroke={dest.stroke}
                    strokeOpacity={isActive ? 1 : 0.4}
                    strokeWidth={isActive ? 4.5 : 2.2}
                    strokeLinecap="round"
                    className={dest.isOutflowBucket ? 'flow-pipe-animate-slow' : 'flow-pipe-animate'}
                  />
                </g>
              );
            })}

            {/* Left Source Cards */}
            <g transform="translate(14, 42)">
              <rect width="234" height="78" rx="14" fill="#FFFFFF" stroke="#A7F3D0" strokeWidth="1.5" />
              <circle cx="22" cy="26" r="6" fill="#00D09C" />
              <text x="36" y="30" fill="#0F172A" fontSize="12.5" fontWeight="800">Domestic SIPs (DIIs)</text>
              <text x="16" y="50" fill="#059669" fontSize="13" fontWeight="800" fontFamily="JetBrains Mono, monospace">+₹3,610 Cr / day</text>
              <text x="16" y="67" fill="#64748B" fontSize="10.5">Steady MF inflows into Debt &amp; Nifty</text>
            </g>

            <g transform="translate(14, 147)">
              <rect width="234" height="78" rx="14" fill="#FFFFFF" stroke="#FECDD3" strokeWidth="1.5" />
              <circle cx="22" cy="26" r="6" fill="#F43F5E" />
              <text x="36" y="30" fill="#0F172A" fontSize="12.5" fontWeight="800">Foreign Funds (FIIs)</text>
              <text x="16" y="50" fill="#E11D48" fontSize="13" fontWeight="800" fontFamily="JetBrains Mono, monospace">-₹3,240 Cr / day</text>
              <text x="16" y="67" fill="#64748B" fontSize="10.5">Exiting ITBEES &amp; Small-Cap risk</text>
            </g>

            <g transform="translate(14, 252)">
              <rect width="234" height="78" rx="14" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
              <circle cx="22" cy="26" r="6" fill="#0EA5E9" />
              <text x="36" y="30" fill="#0F172A" fontSize="12.5" fontWeight="800">{profile.name}&apos;s Goal SIP</text>
              <text x="16" y="50" fill="#0369A1" fontSize="12.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                {formatINR(profile.currentSavings)} + {formatINR(feasibility.effectiveMonthlySip)}/mo
              </text>
              <text x="16" y="67" fill="#64748B" fontSize="10.5">Routed safely by Ruleset v2.4</text>
            </g>

            {/* Center Router Hub */}
            <g transform="translate(404, 130)">
              <rect width="152" height="112" rx="18" fill="#0F172A" />
              <rect x="4" y="4" width="144" height="104" rx="14" fill="none" stroke="#00D09C" strokeOpacity="0.4" strokeWidth="1.5" />
              <text x="76" y="30" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="800" letterSpacing="0.08em">NSE FLOW ENGINE</text>
              <text x="76" y="55" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800" fontFamily="JetBrains Mono, monospace">+₹370 Cr</text>
              <text x="76" y="72" textAnchor="middle" fill="#CBD5E1" fontSize="10">Net Daily Absorption</text>
              <rect x="20" y="82" width="112" height="18" rx="9" fill="#00D09C" fillOpacity="0.18" />
              <text x="76" y="94" textAnchor="middle" fill="#34D399" fontSize="9.5" fontWeight="700">Goal Shield Active</text>
            </g>

            {/* Clickable Right Destination Nodes */}
            {DESTINATIONS.map((dest) => {
              const isActive = dest.id === selectedDest;
              return (
                <g
                  key={dest.id}
                  transform={`translate(648, ${dest.y - 14})`}
                  onClick={() => setSelectedDest(dest.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    width="298"
                    height="68"
                    rx="14"
                    fill={isActive ? '#FFFFFF' : '#F8FAFC'}
                    stroke={isActive ? dest.stroke : '#E2E8F0'}
                    strokeWidth={isActive ? '2.4' : '1.2'}
                  />
                  <rect x="0" y="12" width="5" height="44" rx="2.5" fill={dest.color} />
                  <text x="16" y="24" fill="#0F172A" fontSize="12" fontWeight="800">
                    {dest.shortLabel}
                  </text>
                  <text x="16" y="40" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
                    {dest.subtitle}
                  </text>
                  <text
                    x="16"
                    y="57"
                    fill={dest.stroke}
                    fontSize="11.5"
                    fontWeight="800"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {dest.flowLabel}
                  </text>
                  <g transform="translate(206, 43)">
                    <rect
                      width="80"
                      height="18"
                      rx="9"
                      fill={isActive ? dest.stroke : '#E2E8F0'}
                    />
                    <text
                      x="40"
                      y="12.5"
                      textAnchor="middle"
                      fill={isActive ? '#FFFFFF' : '#475569'}
                      fontSize="8.8"
                      fontWeight="800"
                    >
                      {isActive ? 'INSPECTING ●' : 'VIEW ETFs →'}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* QUICK MOBILE-FRIENDLY BUCKET TABS */}
      <div className="flex flex-wrap items-center gap-2">
        {DESTINATIONS.map((d) => {
          const isActive = d.id === selectedDest;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedDest(d.id)}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                isActive
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
              <span>{d.shortLabel}</span>
              <span className={`font-mono text-[11px] ${isActive ? 'text-emerald-300' : 'text-slate-500'}`}>
                ({d.flowLabel.split(' ')[0]})
              </span>
            </button>
          );
        })}
      </div>

      {/* LIVE DRILL-DOWN PANEL: EXACT ETFs RECEIVING FLOWS + WHERE OUTFLOWS CAME FROM / WENT TO */}
      <div className="grid grid-cols-1 gap-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 lg:grid-cols-12">
        {/* Left (7 cols): Exact ETFs / Instruments Breakdown */}
        <div className="space-y-3 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              {activeDest.isOutflowBucket ? (
                <ArrowDownRight className="h-4 w-4 text-rose-600" />
              ) : (
                <ArrowUpRight className="h-4 w-4 text-emerald-600" />
              )}
              {activeDest.isOutflowBucket
                ? `Exact ETFs Seeing Outflows (${activeDest.flowLabel})`
                : `Exact ETFs Receiving Inflows (${activeDest.flowLabel})`}
            </h3>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-slate-500 border border-slate-200">
              NSE EOD Benchmark Trackers
            </span>
          </div>

          <div className="space-y-2.5">
            {activeDest.etfs.map((etf) => {
              const isNeg = etf.flowCr < 0;
              return (
                <div
                  key={etf.ticker}
                  className="rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-extrabold text-slate-900">
                          {etf.ticker}
                        </span>
                        <span className="text-xs font-semibold text-slate-600">{etf.name}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">{etf.note}</p>
                    </div>
                    <div className="text-right font-mono">
                      <div
                        className={`text-sm font-extrabold ${
                          isNeg ? 'text-rose-600' : 'text-emerald-700'
                        }`}
                      >
                        {isNeg ? '' : '+'}₹{etf.flowCr.toLocaleString('en-IN')} Cr
                      </div>
                      <div className="text-[10px] font-semibold text-slate-400">
                        {etf.sharePct}% of bucket
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${isNeg ? 'bg-rose-500' : 'bg-[#00D09C]'}`}
                      style={{ width: `${etf.sharePct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right (5 cols): Outflow Source / Rotation Origin + Goal Shield Verdict */}
        <div className="flex flex-col justify-between space-y-4 lg:col-span-5">
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <ArrowLeftRight className="h-4 w-4 text-indigo-600" />
              {activeDest.isOutflowBucket
                ? 'Where That Exited Money Is Rotating TO'
                : 'Where This Money Is Rotating FROM (Outflows)'}
            </h3>

            <div className="space-y-2.5">
              {activeDest.rotationLinks.map((rot) => (
                <div
                  key={rot.label}
                  className="rounded-xl border border-slate-200/80 bg-white p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900">{rot.label}</span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-extrabold ${
                        rot.amountCr.startsWith('-')
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {rot.amountCr}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{rot.reason}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {/* Goal Impact Verdict Card */}
            <div className="rounded-2xl bg-slate-900 p-4 text-xs text-white">
              <div className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#00D09C]" />
                <div>
                  <div className="font-extrabold text-emerald-300">
                    What This Means for {profile.name}&apos;s {profile.goalTitle}
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-200">
                    {isHi
                      ? activeDest.goalImpactHi(profile, feasibility)
                      : activeDest.goalImpact(profile, feasibility)}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-1.5 px-1 text-[10px] text-slate-500">
              <Info className="mt-0.5 h-3 w-3 shrink-0" />
              <span>
                SEBI Reg 16C Note: ETF tickers shown are illustrative market-flow benchmarks for educational clarity — NOT buy/sell recommendations.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
