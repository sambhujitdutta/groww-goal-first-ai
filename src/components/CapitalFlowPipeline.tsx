import React, { useState } from 'react';
import { ShieldCheck, ArrowRight, Sparkles, Lock } from 'lucide-react';
import { FeasibilityResult, GoalProfile, LanguageMode, formatINR } from '../engine/allocationEngine';

interface CapitalFlowPipelineProps {
  profile: GoalProfile;
  feasibility: FeasibilityResult;
  language: LanguageMode;
}

type DestinationKey = 'debt' | 'largecap' | 'gold' | 'smallcap';

interface FlowDestination {
  id: DestinationKey;
  title: string;
  subtitle: string;
  flowLabel: string;
  color: string;
  stroke: string;
  badgeBg: string;
  badgeText: string;
  y: number;
  thickness: number;
  goalImpact: (profile: GoalProfile, feas: FeasibilityResult) => string;
  goalImpactHi: (profile: GoalProfile, feas: FeasibilityResult) => string;
}

const DESTINATIONS: FlowDestination[] = [
  {
    id: 'debt',
    title: 'Short-Duration Debt & T-Bills',
    subtitle: 'Safe Accrual Shield (~7%*)',
    flowLabel: '+₹6,420 Cr / wk',
    color: '#00D09C',
    stroke: '#00B386',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-800',
    y: 52,
    thickness: 14,
    goalImpact: (p, f) =>
      `YOUR GOAL CORE (${f.protectedCorpusPct}%): ${p.name}'s ${p.goalTitle} money flows straight into this high-liquidity Debt & Liquid shield — insulated from equity panic.`,
    goalImpactHi: (p, f) =>
      `AAPKA SAFE CORE (${f.protectedCorpusPct}%): ${p.name} ka ${p.goalTitleHinglish} fund isi safe Debt & Liquid pipeline mein surakshit rehta hai.`,
  },
  {
    id: 'largecap',
    title: 'Large-Cap Leaders (Banks, Auto, Pharma)',
    subtitle: 'HDFCBANK · BAJAJ-AUTO · SUNPHARMA',
    flowLabel: '+₹6,310 Cr / wk',
    color: '#3B82F6',
    stroke: '#2563EB',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-blue-800',
    y: 142,
    thickness: 12,
    goalImpact: (p, f) =>
      f.activePlanSplit.equity > 0
        ? `CAPPED SLEEVE (${f.activePlanSplit.equity}%): Domestic DII SIP inflows are supporting large-caps; auto-tapers to 0% in the final 6 months.`
        : `OPTIONAL ONLY (0% active): Strong institutional accumulation here — tracked for market trust, but ${p.name}'s 24-month deadline stays safe in Debt.`,
    goalImpactHi: (p, f) =>
      f.activePlanSplit.equity > 0
        ? `CAPPED SLEEVE (${f.activePlanSplit.equity}%): DII SIP support large-cap mein bana hua hai; aakhri 6 mahine mein automatically 0% ho jayega.`
        : `OPTIONAL ONLY (0%): Institutional buying majboot hai, par aapka 24-mahine ka goal safe Debt mein hi best hai.`,
  },
  {
    id: 'gold',
    title: 'Gold ETF / Inflation Hedge',
    subtitle: 'Central Bank & Tier-2/3 Demand',
    flowLabel: '+₹2,150 Cr / wk',
    color: '#F59E0B',
    stroke: '#D97706',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-800',
    y: 232,
    thickness: 7,
    goalImpact: () =>
      `OPTIONAL 5% HEDGE (25–36m goals): Helpful diversifier for 3-year horizons, kept at 0% inside shorter 24-month deadlines to avoid short-term price swings.`,
    goalImpactHi: () =>
      `OPTIONAL 5% HEDGE (25–36m goals): 3-saal ke goal mein useful hai, par 24 mahine ya kam mein 0% rakhte hain.`,
  },
  {
    id: 'smallcap',
    title: 'Small-Cap & IT Outflows',
    subtitle: 'TCS · TATAMOTORS · High-Beta Midcaps',
    flowLabel: '-₹4,530 Cr / wk',
    color: '#F43F5E',
    stroke: '#E11D48',
    badgeBg: 'bg-rose-100',
    badgeText: 'text-rose-800',
    y: 322,
    thickness: 9,
    goalImpact: (p) =>
      `BLOCKED BY RULESET v2.4: Heavy FII distribution & 38%–47% low delivery here. Zero rupees of ${p.name}'s ${p.goalTitle} are ever exposed to this risk.`,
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
  const [selectedDest, setSelectedDest] = useState<DestinationKey>('debt');
  const activeDest = DESTINATIONS.find((d) => d.id === selectedDest) ?? DESTINATIONS[0];

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs">
      {/* Clean Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              <Sparkles className="h-3 w-3" /> Live Capital Rotation Pipeline
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              Licensed EOD Flows · Global Money Flow Map Pattern
            </span>
          </div>
          <h2 className="mt-1.5 text-lg font-extrabold text-slate-900">
            {isHi
              ? 'Paisa Kahan Se Aa Raha Hai Aur Kahan Jaa Raha Hai? (Live Flow Pipeline)'
              : 'Where Institutional Money Is Flowing Right Now (Visual Pipeline)'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Tap any destination pipe on the right to see exactly how today&apos;s institutional money flow affects{' '}
            <strong>{profile.name}&apos;s {profile.goalTitle}</strong>.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-emerald-300">
          <Lock className="h-3.5 w-3.5 text-[#00D09C]" />
          DIIs Absorbing 111% of FII Selling
        </div>
      </div>

      {/* VISUAL ANIMATED SVG FLOW PIPELINE (Desktop & Responsive Scroll) */}
      <div className="mt-5 overflow-x-auto">
        <div className="min-w-[760px] rounded-2xl bg-slate-50/70 p-4 border border-slate-100">
          <svg
            viewBox="0 0 960 375"
            className="w-full h-auto"
            role="img"
            aria-label="Institutional capital money flow pipeline"
          >
            {/* Column Headers */}
            <text x="16" y="18" fill="#64748B" fontSize="11" fontWeight="700" letterSpacing="0.06em">
              1. CAPITAL SOURCES (EOD)
            </text>
            <text x="392" y="18" fill="#64748B" fontSize="11" fontWeight="700" letterSpacing="0.06em">
              2. NSE LIQUIDITY ROUTER
            </text>
            <text x="650" y="18" fill="#64748B" fontSize="11" fontWeight="700" letterSpacing="0.06em">
              3. WHERE MONEY FLOWS (CLICK ANY)
            </text>

            {/* LEFT → CENTER CURVED PIPES */}
            {/* Source 1: DII SIPs (Emerald Thick) */}
            <path
              d="M 248 82 C 330 82, 330 186, 404 186"
              fill="none"
              stroke="#D1FAE5"
              strokeWidth="18"
              strokeLinecap="round"
            />
            <path
              d="M 248 82 C 330 82, 330 186, 404 186"
              fill="none"
              stroke="#00B386"
              strokeWidth="5"
              strokeLinecap="round"
              className="flow-pipe-animate"
            />

            {/* Source 2: FII Outflow / Rotation (Coral) */}
            <path
              d="M 248 186 C 325 186, 335 186, 404 186"
              fill="none"
              stroke="#FFE4E6"
              strokeWidth="13"
              strokeLinecap="round"
            />
            <path
              d="M 248 186 C 325 186, 335 186, 404 186"
              fill="none"
              stroke="#F43F5E"
              strokeWidth="4"
              strokeLinecap="round"
              className="flow-pipe-animate-slow"
            />

            {/* Source 3: Retail Goal Savers (Sky Blue) */}
            <path
              d="M 248 290 C 330 290, 330 186, 404 186"
              fill="none"
              stroke="#E0F2FE"
              strokeWidth="11"
              strokeLinecap="round"
            />
            <path
              d="M 248 290 C 330 290, 330 186, 404 186"
              fill="none"
              stroke="#0EA5E9"
              strokeWidth="4"
              strokeLinecap="round"
              className="flow-pipe-animate"
            />

            {/* CENTER → RIGHT CURVED DESTINATION PIPES */}
            {DESTINATIONS.map((dest) => {
              const isActive = dest.id === selectedDest;
              const dPath = `M 556 186 C 605 186, 602 ${dest.y + 18}, 648 ${dest.y + 18}`;
              return (
                <g key={dest.id}>
                  <path
                    d={dPath}
                    fill="none"
                    stroke={dest.color}
                    strokeOpacity={isActive ? 0.28 : 0.13}
                    strokeWidth={dest.thickness + (isActive ? 4 : 0)}
                    strokeLinecap="round"
                  />
                  <path
                    d={dPath}
                    fill="none"
                    stroke={dest.stroke}
                    strokeOpacity={isActive ? 1 : 0.45}
                    strokeWidth={isActive ? 4.5 : 2.5}
                    strokeLinecap="round"
                    className={dest.id === 'smallcap' ? 'flow-pipe-animate-slow' : 'flow-pipe-animate'}
                  />
                </g>
              );
            })}

            {/* LEFT SOURCE CARDS */}
            {/* Card 1: DII / Domestic SIPs */}
            <g transform="translate(14, 42)">
              <rect width="234" height="78" rx="14" fill="#FFFFFF" stroke="#A7F3D0" strokeWidth="1.5" />
              <circle cx="22" cy="26" r="6" fill="#00D09C" />
              <text x="36" y="30" fill="#0F172A" fontSize="12.5" fontWeight="800">
                Domestic SIPs (DIIs)
              </text>
              <text x="16" y="50" fill="#059669" fontSize="13" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                +₹3,610 Cr / day
              </text>
              <text x="16" y="67" fill="#64748B" fontSize="10.5">
                Steady Indian MF inflows stabilizing NSE
              </text>
            </g>

            {/* Card 2: FII Institutional */}
            <g transform="translate(14, 147)">
              <rect width="234" height="78" rx="14" fill="#FFFFFF" stroke="#FECDD3" strokeWidth="1.5" />
              <circle cx="22" cy="26" r="6" fill="#F43F5E" />
              <text x="36" y="30" fill="#0F172A" fontSize="12.5" fontWeight="800">
                Foreign Funds (FIIs)
              </text>
              <text x="16" y="50" fill="#E11D48" fontSize="13" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                -₹3,240 Cr / day
              </text>
              <text x="16" y="67" fill="#64748B" fontSize="10.5">
                Selling IT/Small-caps on global yields
              </text>
            </g>

            {/* Card 3: Your Goal Plan */}
            <g transform="translate(14, 252)">
              <rect width="234" height="78" rx="14" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
              <circle cx="22" cy="26" r="6" fill="#0EA5E9" />
              <text x="36" y="30" fill="#0F172A" fontSize="12.5" fontWeight="800">
                {profile.name}&apos;s Goal SIP
              </text>
              <text x="16" y="50" fill="#0369A1" fontSize="12.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                {formatINR(profile.currentSavings)} + {formatINR(feasibility.effectiveMonthlySip)}/mo
              </text>
              <text x="16" y="67" fill="#64748B" fontSize="10.5">
                Routed by Ruleset v2.4 (Goal First)
              </text>
            </g>

            {/* CENTER ROUTER NODE */}
            <g transform="translate(404, 130)">
              <rect width="152" height="112" rx="18" fill="#0F172A" />
              <rect x="4" y="4" width="144" height="104" rx="14" fill="none" stroke="#00D09C" strokeOpacity="0.4" strokeWidth="1.5" />
              <text x="76" y="30" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="800" letterSpacing="0.08em">
                NSE FLOW ENGINE
              </text>
              <text x="76" y="55" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                +₹370 Cr
              </text>
              <text x="76" y="72" textAnchor="middle" fill="#CBD5E1" fontSize="10">
                Net Daily Absorption
              </text>
              <rect x="20" y="82" width="112" height="18" rx="9" fill="#00D09C" fillOpacity="0.18" />
              <text x="76" y="94" textAnchor="middle" fill="#34D399" fontSize="9.5" fontWeight="700">
                Goal Shield Active
              </text>
            </g>

            {/* RIGHT DESTINATION NODES (CLICKABLE!) */}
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
                    strokeWidth={isActive ? '2.2' : '1.2'}
                  />
                  <rect x="0" y="12" width="5" height="44" rx="2.5" fill={dest.color} />
                  <text x="16" y="24" fill="#0F172A" fontSize="12" fontWeight="800">
                    {dest.title}
                  </text>
                  <text x="16" y="41" fill="#64748B" fontSize="10.2">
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
                  {dest.id === 'debt' && (
                    <g transform="translate(178, 43)">
                      <rect width="110" height="18" rx="9" fill="#D1FAE5" />
                      <text x="55" y="12.5" textAnchor="middle" fill="#065F46" fontSize="9" fontWeight="800">
                        YOUR GOAL HERE
                      </text>
                    </g>
                  )}
                  {dest.id === 'smallcap' && (
                    <g transform="translate(198, 43)">
                      <rect width="90" height="18" rx="9" fill="#FFE4E6" />
                      <text x="45" y="12.5" textAnchor="middle" fill="#9F1239" fontSize="9" fontWeight="800">
                        LOCKED OUT
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* SIMPLE 1-LINE SELECTED PIPE TRANSLATION FOR THE USER */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900 px-5 py-3.5 text-white">
        <div className="flex items-start gap-2.5 text-xs sm:text-sm">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#00D09C]" />
          <div>
            <span className="font-extrabold text-emerald-300">{activeDest.title}: </span>
            <span className="text-slate-100">
              {isHi
                ? activeDest.goalImpactHi(profile, feasibility)
                : activeDest.goalImpact(profile, feasibility)}
            </span>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400">
          Tap other pipes above <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </div>
  );
};
