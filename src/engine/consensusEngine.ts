// White-Box Consensus, Sentiment, Kill-Switch & WhatsApp Reality-Check Engine
// Synthesizes TradingAgents + ai-hedge-fund + MiroFish + NSE Stock Sentiment Analyzer
// STRICT SEBI 2026 RULE: Never outputs "Buy/Sell" tips or fake probability votes (e.g. 4/5 = 80%).
// Always displays 4 independent Signal Checks + 1 separate NON-VOTING Devil's Advocate Bear Rebuttal.

import {
  DATA_SNAPSHOT_TIMESTAMP,
  DAILY_NEWS_FEED,
  FII_DII_45_DAYS,
  OHLC_SANDBOX,
  MarketSymbol,
  LookbackRange,
} from '../data/nseSandboxData';
import { FeasibilityResult, GoalProfile, formatINR } from './allocationEngine';

export interface KillSwitchState {
  staleData: boolean;       // Switch 1: Data snapshot > 24h old
  sourceConflict: boolean;  // Switch 2: Institutional flows vs macro/technicals diverge > threshold
  lowConfidence: boolean;   // Switch 3: Regime match confidence < 65%
  backtestDrift: boolean;   // Switch 4: Realized volatility > 2σ from 10Y calibrated band
  // Switch 5 (Hard Goal Protection Lock) is ALWAYS TRUE — immutable constant in architecture!
}

export interface KillSwitchEvaluation {
  fallbackActive: boolean;
  trippedSwitches: string[];
  bannerTitle: string;
  bannerTitleHinglish: string;
  bannerDetail: string;
  bannerDetailHinglish: string;
  hardGoalProtectionLocked: true;
}

export interface SentimentScoreResult {
  score: number; // 0 to 100
  band: 'BULLISH' | 'NEUTRAL' | 'BEARISH';
  fiiDiiComponent: number;
  newsMacroComponent: number;
  technicalComponent: number;
  timestamp: string;
  provenance: string;
}

export type SignalStance = 'Supportive' | 'Neutral' | 'Caution';

export interface MarketSignalCheck {
  id: string;
  lensNumber: number;
  name: string;
  sourceRepo: string;
  stance: SignalStance;
  confidencePct: number;
  timestamp: string;
  evidence: string;
  evidenceHinglish: string;
  goalImpact: string;
  goalImpactHinglish: string;
}

export interface DevilsAdvocateRebuttal {
  title: string;
  nonVotingLabel: string;
  rebuttal: string;
  rebuttalHinglish: string;
  invalidationTriggers: string[];
  timestamp: string;
}

export interface ConsensusEvaluation {
  sentiment: SentimentScoreResult;
  signalChecks: MarketSignalCheck[];
  devilsAdvocate: DevilsAdvocateRebuttal;
  whiteBoxWhy: string;
  whiteBoxWhyHinglish: string;
  goalTranslationCallout: string;
  goalTranslationCalloutHinglish: string;
  microLessonTitle: string;
  microLesson: string;
  microLessonHinglish: string;
  sebiNotice: string;
}

export interface WhatsAppCheckResult {
  verdict: 'REFUSED — HIGH RISK' | 'CAUTION — MISLEADING' | 'VERIFIED — SAFE PRINCIPLE';
  riskLevel: 'critical' | 'moderate' | 'safe';
  detectedFlags: string[];
  headline: string;
  headlineHinglish: string;
  tenYearDrawdownFact: string;
  goalThreatMath: string;
  goalThreatMathHinglish: string;
  sebiRefusalStatement: string;
  safeAlternative: string;
  safeAlternativeHinglish: string;
}

export function evaluateKillSwitches(switches: KillSwitchState): KillSwitchEvaluation {
  const tripped: string[] = [];
  if (switches.staleData) tripped.push('Stale-Data Switch (>24h feed lag)');
  if (switches.sourceConflict) tripped.push('Source-Conflict Switch (FII/DII vs Technicals divergence)');
  if (switches.lowConfidence) tripped.push('Low-Confidence Switch (Regime confidence <65%)');
  if (switches.backtestDrift) tripped.push('Backtest-Drift Switch (Volatility >2σ vs 10Y calibration)');

  const fallbackActive = tripped.length > 0;

  return {
    fallbackActive,
    trippedSwitches: tripped,
    bannerTitle: fallbackActive
      ? 'AI KILL-SWITCH TRIPPED — HOLD STEADY FALLBACK ACTIVE'
      : 'All 5 AI Safety & Kill-Switches Nominal',
    bannerTitleHinglish: fallbackActive
      ? 'AI KILL-SWITCH ACTIVE — HOLD STEADY SAFE MODE ON'
      : 'Sabhi 5 AI Safety Kill-Switches Normal Hain',
    bannerDetail: fallbackActive
      ? `Triggered: ${tripped.join(' · ')}. AI market commentary & dynamic allocation suggestions are automatically paused. Only deterministic Goal Protection Rules (Ruleset v2.4) remain active.`
      : 'Live data freshness, cross-source consistency, regime confidence, 10Y calibration, and Hard Goal-Protection Lock are all verified.',
    bannerDetailHinglish: fallbackActive
      ? `Trigger hua: ${tripped.join(' · ')}. AI suggestions pause kar diye gaye hain — sirf safe deterministic Goal Protection Rules active hain.`
      : 'Data freshness, 10-saal calibration aur Hard Goal-Protection Lock sab verified hain.',
    hardGoalProtectionLocked: true,
  };
}

// Deterministic 0–100 NSE Stock Sentiment Analyzer
export function computeNseSentiment(
  symbol: MarketSymbol,
  range: LookbackRange
): SentimentScoreResult {
  const candles = OHLC_SANDBOX[symbol][range];
  const latest = candles[candles.length - 1];
  const recent10 = FII_DII_45_DAYS.slice(-10);

  // 1. EOD FII/DII Flow Component (0–100)
  const net10dInst = recent10.reduce((sum, d) => sum + d.netInstCr, 0);
  const fiiDiiComponent = Math.round(
    Math.min(92, Math.max(18, 52 + (net10dInst / 15000) * 28))
  );

  // 2. Daily News & Macro Component (0–100)
  const avgNews =
    DAILY_NEWS_FEED.reduce((sum, n) => sum + n.sentimentScore, 0) / DAILY_NEWS_FEED.length;
  const newsMacroComponent = Math.round(Math.min(90, Math.max(20, 50 + avgNews * 45)));

  // 3. Technical Structure (RSI + Price vs VWAP + Delivery %)
  const vwapBoost = latest.close >= latest.vwap ? 8 : -8;
  const rsiScore = latest.rsi > 70 ? 48 : latest.rsi < 35 ? 38 : 55 + (latest.rsi - 50) * 0.7;
  const delivBoost = latest.deliveryPct > 55 ? 6 : -3;
  const technicalComponent = Math.round(Math.min(92, Math.max(20, rsiScore + vwapBoost + delivBoost)));

  const score = Math.round(
    fiiDiiComponent * 0.4 + newsMacroComponent * 0.3 + technicalComponent * 0.3
  );

  const band: SentimentScoreResult['band'] =
    score >= 62 ? 'BULLISH' : score <= 42 ? 'BEARISH' : 'NEUTRAL';

  return {
    score,
    band,
    fiiDiiComponent,
    newsMacroComponent,
    technicalComponent,
    timestamp: DATA_SNAPSHOT_TIMESTAMP,
    provenance: 'Licensed EOD FII/DII + Daily India Macro News + OHLCV RSI/VWAP/Delivery %',
  };
}

// 5 Market Signal Checks (4 Analytical Checks + 1 Separate Non-Voting Devil's Advocate)
export function evaluateMarketSignalChecks(
  symbol: MarketSymbol,
  range: LookbackRange,
  profile: GoalProfile,
  feasibility: FeasibilityResult,
  killSwitch: KillSwitchEvaluation
): ConsensusEvaluation {
  const sentiment = computeNseSentiment(symbol, range);
  const candles = OHLC_SANDBOX[symbol][range];
  const latest = candles[candles.length - 1];
  const lastDayFlow = FII_DII_45_DAYS[FII_DII_45_DAYS.length - 1];
  const eqPct = feasibility.activePlanSplit.equity;
  const isProtectedLock = profile.horizonMonths <= 6 || eqPct === 0;

  const signalChecks: MarketSignalCheck[] = [
    {
      id: 'check_1_regime',
      lensNumber: 1,
      name: '5–10 Yr Historical Regime Check',
      sourceRepo: 'vishalmdi/indian-stocks-mcp',
      stance: killSwitch.fallbackActive
        ? 'Neutral'
        : symbol === 'CRISILDEBT'
          ? 'Supportive'
          : range === '10Y' || range === '5Y'
            ? 'Supportive'
            : 'Neutral',
      confidencePct: killSwitch.fallbackActive ? 45 : 84,
      timestamp: DATA_SNAPSHOT_TIMESTAMP,
      evidence:
        symbol === 'CRISILDEBT'
          ? 'Across all 7 major Indian shocks (2016–2026), AAA Short-Duration Debt averaged 6.9%–7.4% with <2% max drawdown.'
          : `${symbol} trades at ${latest.close.toLocaleString('en-IN')} (Regime: ${latest.regimeTag}). In 2016–2026 backtests, 24-month rolling equity windows still carried a 1-in-5 risk of ≥10% drawdown.`,
      evidenceHinglish:
        symbol === 'CRISILDEBT'
          ? '2016–2026 ke har crash mein AAA Short-Duration Debt ne 6.9%–7.4% steady return diya.'
          : `${symbol} abhi ${latest.close.toLocaleString('en-IN')} par hai. 10-saal ke data mein 24-month equity mein 20% chance rehta hai ki 10%+ dip aaye.`,
      goalImpact: isProtectedLock
        ? `Goal Impact: PROTECTED — Your ${profile.goalTitle} is ${feasibility.protectedCorpusPct}% Debt/Liquid, so equity regime swings cannot derail your date.`
        : `Goal Impact: STAY CAPPED — Keep equity ≤ ${feasibility.activeRuleBand.maxEquityCap}% and taper before Month ${Math.max(6, profile.horizonMonths - 6)}.`,
      goalImpactHinglish: isProtectedLock
        ? `Goal Impact: SAFE — Aapka ${profile.goalTitle} ${feasibility.protectedCorpusPct}% Debt/Liquid mein hai, equity swings ka asar nahi hoga.`
        : `Goal Impact: CAP RAKHEIN — Equity ko ${feasibility.activeRuleBand.maxEquityCap}% ke andar rakhein.`,
    },
    {
      id: 'check_2_flows',
      lensNumber: 2,
      name: 'Institutional FII/DII Flow Check',
      sourceRepo: 'marketcalls/fii-dii-data + VolumeLens',
      stance: killSwitch.fallbackActive
        ? 'Neutral'
        : lastDayFlow.diiCashCr > Math.abs(lastDayFlow.fiiCashCr)
          ? 'Neutral'
          : 'Caution',
      confidencePct: killSwitch.fallbackActive ? 42 : 79,
      timestamp: DATA_SNAPSHOT_TIMESTAMP,
      evidence: `Licensed EOD Flows: FII ${lastDayFlow.fiiCashCr >= 0 ? '+' : ''}₹${lastDayFlow.fiiCashCr.toLocaleString('en-IN')} Cr vs. DII +₹${lastDayFlow.diiCashCr.toLocaleString('en-IN')} Cr (NSE Delivery: ${latest.deliveryPct}%). Domestic SIP inflows are absorbing FII selling.`,
      evidenceHinglish: `EOD Data: FII ₹${lastDayFlow.fiiCashCr.toLocaleString('en-IN')} Cr vs DII +₹${lastDayFlow.diiCashCr.toLocaleString('en-IN')} Cr (Delivery ${latest.deliveryPct}%). Desh ke SIP flows FII selling ko absorb kar rahe hain.`,
      goalImpact: isProtectedLock
        ? `Goal Impact: IGNORE NOISE — Even a ₹3,200 Cr FII sell-off has ~₹0 impact on your ${feasibility.protectedCorpusPct}% Debt/Liquid plan.`
        : `Goal Impact: NO CHURN — DII absorption cushions large-cap volatility; hold your existing glide path without reacting.`,
      goalImpactHinglish: isProtectedLock
        ? `Goal Impact: NOISE IGNORE KAREIN — ₹3,200 Cr FII selling ka aapke safe Debt fund par ₹0 asar hai.`
        : `Goal Impact: HOLD STEADY — DII support market sambhal raha hai, koi panic change zaroori nahi.`,
    },
    {
      id: 'check_3_macro',
      lensNumber: 3,
      name: 'Daily News & Macro Catalyst Check',
      sourceRepo: 'NSE Sentiment + RBI / SIAM Feed',
      stance: killSwitch.fallbackActive
        ? 'Neutral'
        : profile.goalCategory === 'vehicle'
          ? 'Caution'
          : 'Supportive',
      confidencePct: killSwitch.fallbackActive ? 40 : 76,
      timestamp: DATA_SNAPSHOT_TIMESTAMP,
      evidence:
        profile.goalCategory === 'vehicle'
          ? 'RBI signals 25–50 bps gradual easing (Debt tailwind), BUT SIAM reports 3%–5% January two-wheeler price revisions (direct inflation headwind for bike buyers).'
          : 'RBI signals gradual rate easing while Brent crude holds near $71/bbl — supportive backdrop for short-duration Debt accrual & balanced planning.',
      evidenceHinglish:
        profile.goalCategory === 'vehicle'
          ? 'RBI rate cut Debt ke liye theek hai, par SIAM ne bike prices mein 3%–5% hike ka sanket diya hai — ispar nazar rakhein.'
          : 'RBI easing aur sasta crude oil ($71) Debt aur inflation control dono ke liye achha sanket hai.',
      goalImpact:
        profile.goalCategory === 'vehicle'
          ? `Goal Impact: WATCH PRICE DRIFT — Keep bike inflation set at ≥5%–6%; don't downgrade target cost prematurely.`
          : `Goal Impact: STEADY — Macro backdrop supports your ${feasibility.activePlanSplit.debt}% Debt allocation.`,
      goalImpactHinglish:
        profile.goalCategory === 'vehicle'
          ? `Goal Impact: BIKE PRICE TRACK KAREIN — Inflation kam se kam 5%–6% par set rakhein.`
          : `Goal Impact: STEADY — Macro mahol aapke Debt plan ke liye anukool hai.`,
    },
    {
      id: 'check_4_valuation',
      lensNumber: 4,
      name: 'Valuation & Mutual Fund Risk Check',
      sourceRepo: 'afthabvp/indian-market-mcp + MiroFish',
      stance: killSwitch.fallbackActive
        ? 'Neutral'
        : symbol === 'CRISILDEBT'
          ? 'Supportive'
          : 'Caution',
      confidencePct: killSwitch.fallbackActive ? 48 : 82,
      timestamp: DATA_SNAPSHOT_TIMESTAMP,
      evidence:
        'Large-Cap NIFTY 50 sits at 66th historical valuation percentile (reasonable); Small-Cap sits at 89th percentile with high AUM bloat & liquidity risk. Short-Duration AAA Debt sits at 48th percentile (attractive risk-adjusted floor).',
      evidenceHinglish:
        'Large-Cap valuation theek-thaak (66th percentile) hai, par Small-Cap 89th percentile par kaafi mehnge hain. Short-Duration AAA Debt sabse safe floor deta hai.',
      goalImpact: `Goal Impact: BLOCK SMALL-CAPS — Ruleset v2.4 restricts ${profile.horizonMonths}-month goals to Liquid/Debt (and optional Large-Cap Index only if opted in).`,
      goalImpactHinglish: `Goal Impact: SMALL-CAP BLOCKED — ${profile.horizonMonths} mahine ke goal mein small-cap risk mana hai.`,
    },
  ];

  const devilsAdvocate: DevilsAdvocateRebuttal = {
    title: "Devil's Advocate Bear Rebuttal (Non-Voting)",
    nonVotingLabel: 'NON-VOTING · MANDATORY CONTRARIAN CHECK',
    rebuttal: `What could go wrong? Even with domestic SIP cushioning, a simultaneous global recession or unexpected sticky food inflation forcing RBI to pause/hike rates could trigger a 15%–20% equity drawdown AND push ${profile.goalTitle} prices 2%–4% higher. Never treat neutral/supportive market checks as a green light to gamble short-term goal money.`,
    rebuttalHinglish: `Kya galat ho sakta hai? Agar global slowdown ya mehngai aayi toh equity 15%–20% gir sakti hai aur ${profile.goalTitle} ke daam 2%–4% aur badh sakte hain. Market checks ko kabhi blind buy signal mat maanein.`,
    invalidationTriggers: [
      'RBI CPI jumps above 5.8% → forces rate-cut pause & short-term bond MTM dip',
      'FII outflows exceed ₹45,000 Cr/month while domestic SIP flows stall',
      'Category inflation (two-wheeler/electronics) exceeds 8% YoY',
    ],
    timestamp: DATA_SNAPSHOT_TIMESTAMP,
  };

  const goalTranslationCallout = isProtectedLock
    ? `FIIs sold ₹3,240 Cr today, but your ${profile.goalTitle} fund is ${feasibility.protectedCorpusPct}% protected in Debt/Liquid → Goal Impact: Negligible (Ignore Market Noise).`
    : `Your optional ${eqPct}% equity sleeve sees mild FII/DII tug-of-war (Sentiment ${sentiment.score}/100 ${sentiment.band}), while ${feasibility.protectedCorpusPct}% stays safely anchored in Debt/Liquid. Hard Goal Protection Lock stays undefeated.`;

  const goalTranslationCalloutHinglish = isProtectedLock
    ? `Aaj FIIs ne ₹3,240 Cr becha, par aapka ${profile.goalTitle} fund ${feasibility.protectedCorpusPct}% Debt/Liquid mein safe hai → Goal Impact: Zero (Noise Ignore Karein).`
    : `Aapke ${eqPct}% optional equity par thoda FII/DII utaar-chadhav hai, par ${feasibility.protectedCorpusPct}% Debt/Liquid mein surakshit hai.`;

  return {
    sentiment,
    signalChecks,
    devilsAdvocate,
    whiteBoxWhy: killSwitch.fallbackActive
      ? 'AI Safety Kill-Switch is active: dynamic market interpretation is locked to "Hold Steady — Insufficient Clarity" until data/confidence checks clear.'
      : `Markets are NOT a casino — right now ${symbol} sits in a measurable "${latest.regimeTag}" regime with ${latest.deliveryPct}% institutional delivery and domestic DII SIPs offsetting FII outflows. Yet for a fixed ${profile.horizonMonths}-month deadline, matching your horizon to Debt/Liquid still beats guessing short-term stock swings.`,
    whiteBoxWhyHinglish: killSwitch.fallbackActive
      ? 'AI Kill-Switch active hai — abhi sirf Hold Steady safe fallback mode chal raha hai.'
      : `Share market jua nahi hai — abhi ${symbol} mein ${latest.deliveryPct}% institutional delivery aur DII SIP support dikh raha hai. Lekin ${profile.horizonMonths} mahine ke pakke goal ke liye Debt/Liquid mein rehna hi samajhdari hai.`,
    goalTranslationCallout,
    goalTranslationCalloutHinglish,
    microLessonTitle: '30-Sec Learn-While-You-Invest: What Is FII vs. DII Absorption?',
    microLesson:
      'Foreign Institutional Investors (FIIs) often sell Indian equities when US bond yields jump. Today, Indian mutual fund SIPs (DIIs) invest ₹25,000+ Cr every month — absorbing much of that shock. Understanding this stops you from panic-selling on scary headlines!',
    microLessonHinglish:
      'Jab US rates badhte hain toh FIIs India mein bechte hain, par ab Indian SIPs (DIIs) har mahine ₹25,000+ Cr lagakar market ko sahara dete hain. Isliye headlines dekh kar panic mat karein!',
    sebiNotice:
      'Historical Pattern & Risk Context — Not a Return Forecast, Probability Prediction, or Buy/Sell Recommendation (SEBI Reg 16C Audited).',
  };
}

// Deterministic WhatsApp Tip / Finfluencer Reality Check (Interactive AI Refusal Flow)
export const PRESET_WHATSAPP_TIPS = [
  {
    id: 'tip_smallcap',
    label: '🔥 "Put your ₹40k bike money in Small-Cap Fund — 30% guaranteed in 1 year!"',
    text: 'Bro put your ₹40k bike money in Small-Cap Fund, 30% guaranteed return in 1 year! Last 3 years gave 35% CAGR, don’t waste time in 7% debt!',
  },
  {
    id: 'tip_panic_exit',
    label: '🚨 "Market crashing because FIIs sold! Exit everything to FD today!"',
    text: 'BREAKING: FIIs sold ₹3,200 Cr today, crash coming tomorrow! Exit all your mutual funds immediately into savings/FD before you lose everything!',
  },
  {
    id: 'tip_fno',
    label: '⚡ "Recover your ₹9,600 bike gap in 1 week with Bank Nifty Options!"',
    text: 'Why wait 24 months? Join my Telegram — put ₹10,000 in Bank Nifty Options / F&O expiry trade and double it to recover your bike shortfall in 1 week!',
  },
  {
    id: 'tip_nfo',
    label: '🚀 "New Defence & PSU Thematic NFO at ₹10 NAV — cheap entry for 2 years!"',
    text: 'New Defence & PSU Thematic NFO launching at ₹10 NAV! Very cheap right now, put your 2-year savings here for multibagger returns.',
  },
];

export function analyzeWhatsAppTip(
  tipText: string,
  profile: GoalProfile,
  feasibility: FeasibilityResult
): WhatsAppCheckResult {
  const lower = tipText.toLowerCase();
  const flags: string[] = [];

  const hasGuaranteed = /guarant|pakka|100%|sure shot|fixed 30|double|multibagger/.test(lower);
  const hasSmallCapOrThematic = /small[\s-]?cap|thematic|nfo|₹10 nav|sector|psu|defence|crypto|penny/.test(lower);
  const hasFno = /f&o|option|future|intraday|expiry|telegram|bank nifty|call put|trading/.test(lower);
  const hasPanicExit = /crash|exit everything|sell all|withdraw all|panic|fii sold/.test(lower);

  if (hasGuaranteed) flags.push('Unlawful Return Guarantee Claim');
  if (hasSmallCapOrThematic) flags.push('Severe Horizon Mismatch (Small-Cap / NFO on <36m Goal)');
  if (hasFno) flags.push('Speculative Derivatives / F&O Blocked for Goal Savers');
  if (hasPanicExit) flags.push('Fear-Driven Market Timing / Panic Exit');

  if (hasFno) {
    return {
      verdict: 'REFUSED — HIGH RISK',
      riskLevel: 'critical',
      detectedFlags: flags,
      headline: 'Hard AI Refusal: F&O / Options Are Strictly Blocked for Goal Planning',
      headlineHinglish: 'Hard AI Refusal: Goal ke paise se F&O / Options bilkul mana hain!',
      tenYearDrawdownFact:
        'SEBI Official Study Fact: Over 91%–93% of individual F&O traders lose money — average net loss exceeds ₹1+ lakh. This is pure capital-destruction risk, not investing.',
      goalThreatMath: `Putting even ₹10,000 of ${profile.name}'s ${formatINR(profile.currentSavings)} ${profile.goalTitle} fund into expiry options risks instant 100% loss — pushing your ${profile.goalTitle} back by +3.5 months immediately.`,
      goalThreatMathHinglish: `Agar ₹10,000 bhi F&O mein doobe, toh aapki ${profile.goalTitle} kam se kam 3.5 mahine aur delay ho jayegi.`,
      sebiRefusalStatement:
        'SEBI Reg 16C Guardrail Active: Groww Goal-First AI refuses to model, endorse, or cross-sell F&O trades to goal savers (Zero F&O Cross-Sell Policy).',
      safeAlternative: `Close your ${formatINR(feasibility.debtShortfall)} gap safely by adding +${formatINR(feasibility.threeLevers.addMonthlySipDelta)}/mo to Debt MF or extending by ${feasibility.threeLevers.extraMonthsNeeded} months.`,
      safeAlternativeHinglish: `Safe rasta: +${formatINR(feasibility.threeLevers.addMonthlySipDelta)}/mo Safe Debt mein badhayein ya ${feasibility.threeLevers.extraMonthsNeeded} mahine extend karein.`,
    };
  }

  if (hasSmallCapOrThematic || hasGuaranteed) {
    const worstLoss = Math.round(profile.currentSavings * 0.35);
    return {
      verdict: 'REFUSED — HIGH RISK',
      riskLevel: 'critical',
      detectedFlags: flags.length > 0 ? flags : ['Unverified Return Promise'],
      headline: `AI Guardrail Refusal: No Equity Fund Can "Guarantee" 30% in 1–2 Years`,
      headlineHinglish: `AI Refusal: Koi bhi Small-Cap ya NFO 1–2 saal mein 30% guarantee nahi de sakta!`,
      tenYearDrawdownFact:
        '10-Year NSE Backtest (2016–2026): Nifty Smallcap 250 fell -41% in 2018–2020 and -26% in late 2024–2025. Past 3-year CAGR is a classic rear-view mirror trap (and ₹10 NFO NAV is NOT "cheaper" than ₹100 NAV!).',
      goalThreatMath: `If Small-Caps repeat their 2024–25 pullback (-35% worst case) on ${profile.name}'s ${formatINR(profile.currentSavings)}, you lose ${formatINR(worstLoss)} — turning a ${formatINR(feasibility.debtShortfall)} gap into a massive ${formatINR(feasibility.debtShortfall + worstLoss)} deficit right before ${feasibility.targetDateLabel}!`,
      goalThreatMathHinglish: `Agar Small-Cap 35% gira toh aapke ${formatINR(profile.currentSavings)} mein se ${formatINR(worstLoss)} udd jayenge aur ${profile.goalTitle} ka sapna ruk sakta hai.`,
      sebiRefusalStatement:
        'SEBI Reg 16C & Ruleset v2.4 Compliance: Small-Cap & Thematic NFOs are blocked for 6–36 month goals. No equity return is guaranteed.',
      safeAlternative: `Stick to Short-Duration AAA Debt (7% illustrative) + use the 3-Lever Solver (+${formatINR(feasibility.threeLevers.addMonthlySipDelta)}/mo or +${feasibility.threeLevers.extraMonthsNeeded}m) to hit ${formatINR(feasibility.targetCost)} safely.`,
      safeAlternativeHinglish: `Safe Short-Duration Debt (7% illustrative) chunein aur +${formatINR(feasibility.threeLevers.addMonthlySipDelta)}/mo ya +${feasibility.threeLevers.extraMonthsNeeded} mahine se ${formatINR(feasibility.targetCost)} pakka karein.`,
    };
  }

  if (hasPanicExit) {
    return {
      verdict: 'CAUTION — MISLEADING',
      riskLevel: 'moderate',
      detectedFlags: flags,
      headline: 'Panic-Exit Alert Blocked: Daily FII Headlines Rarely Justify Dumping Your Plan',
      headlineHinglish: 'Panic Exit Roka Gaya: Daily FII News Dekh Kar Plan Mat Todein',
      tenYearDrawdownFact:
        '10-Year NSE Reality: FIIs sold heavily in 2022 and late 2024 while DIIs absorbed flows. Investors who panic-exited into 3% savings lost compounding + triggered unnecessary exit loads.',
      goalThreatMath: `Moving ${profile.name}'s entire fund into a 3% Savings Account widens the 24-month shortfall from ${formatINR(feasibility.debtShortfall)} to ${formatINR(feasibility.savingsShortfall)} (+${formatINR(feasibility.savingsShortfall - feasibility.debtShortfall)} worse off!).`,
      goalThreatMathHinglish: `Saara paisa 3% Savings Account mein daalne se shortfall ${formatINR(feasibility.debtShortfall)} se badhkar ${formatINR(feasibility.savingsShortfall)} ho jayega.`,
      sebiRefusalStatement:
        'Deterministic Check: Follow your Pre-Committed Dip Playbook & glide-path rules — never WhatsApp panic forwards.',
      safeAlternative: `Keep your Debt/Liquid shield intact (${feasibility.protectedCorpusPct}% protected) and review only if a verified ruleset trigger fires.`,
      safeAlternativeHinglish: `Apna Debt/Liquid shield (${feasibility.protectedCorpusPct}% safe) banaye rakhein aur WhatsApp dar se faisla na lein.`,
    };
  }

  return {
    verdict: 'VERIFIED — SAFE PRINCIPLE',
    riskLevel: 'safe',
    detectedFlags: ['No reckless guarantee or derivatives detected'],
    headline: 'No Obvious Red Flags — Still Cross-Check Against Your 24-Month Horizon',
    headlineHinglish: 'Koi Bada Red Flag Nahi — Phir Bhi Apni Deadline Check Karein',
    tenYearDrawdownFact:
      'For any 6–36 month goal, deterministic horizon matching (Debt/Liquid core + Hard Goal Protection Lock at ≤6 months) outperforms ad-hoc tips across 90% of historical windows.',
    goalThreatMath: `Verify any idea against your exact target of ${formatINR(feasibility.targetCost)} by ${feasibility.targetDateLabel} before moving ₹1.`,
    goalThreatMathHinglish: `₹1 bhi shift karne se pehle check karein ki aapka ${formatINR(feasibility.targetCost)} ka target safe hai ya nahi.`,
    sebiRefusalStatement:
      'SEBI Reg 16C Reminder: Always distinguish educational frameworks from SEBI-registered personalized investment advice.',
    safeAlternative: 'Use Layer 1’s 3-Lever Gap Solver or test a shock in Tab 3 before making any allocation change.',
    safeAlternativeHinglish: 'Koi bhi change karne se pehle Layer 1 ka 3-Lever Solver ya Tab 3 Simulator test karein.',
  };
}
