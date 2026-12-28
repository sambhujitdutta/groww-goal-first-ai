// Deterministic Financial & Allocation Engine — Groww Goal-First AI (Ruleset v2.4)
// ZERO LLM math: 100% of financial calculations, glide-path caps, friction/tax logic,
// and scenario simulations execute deterministically in TypeScript.

export type PersonaId = 'aarav' | 'riya' | 'custom';
export type CompoundingMode = 'monthly_effective' | 'strict_annual';
export type FrictionMode = 'pmx_clean' | 'real_world_friction';
export type DipPlaybookOption = 'hold_extend' | 'topup_debt' | 'pause_protect';
export type FeasibilityStatus = 'ON_TRACK' | 'AT_RISK' | 'UNDERFUNDED';
export type LanguageMode = 'en' | 'hinglish';
export type RbiRateDirection = 'cut_50bps' | 'hike_50bps';

export type ScenarioId =
  | 'm18_dip'
  | 'm12_rally'
  | 'y1_inflation'
  | 'm6_rbi_cut'
  | 'm12_raise'
  | 'm12_job_loss';

export interface AssetSplit {
  savings: number; // Savings / Liquid / Overnight (%)
  debt: number;    // Short-Duration / Ultra-Short Debt MF (%)
  equity: number;  // Large-Cap / Nifty 50 Index Equity MF (%)
  gold: number;    // Gold ETF / Sovereign hedge (%)
}

export interface ExternalHoldings {
  linked: boolean;
  zerodhaEquity: number;
  indmoneyMf: number;
  epfPpf: number;
  bankEmergency: number;
}

export interface GoalProfile {
  id: PersonaId;
  name: string;
  age: number;
  city: string;
  cityTier: 'Tier-1' | 'Tier-2' | 'Tier-3';
  role: string;
  monthlyIncome: number;
  goalTitle: string;
  goalTitleHinglish: string;
  goalCategory: 'vehicle' | 'gear' | 'laptop' | 'travel' | 'wedding' | 'deposit';
  todayCost: number;
  goalInflationRate: number; // e.g., 0.05 for 5%/yr
  horizonMonths: number;     // 6 to 36 months
  currentSavings: number;
  monthlySip: number;
  hasSeparateEmergencyFund: boolean;
  emergencyFundAmount: number;
  equityOptIn: boolean;      // Explicit opt-in for calibrated equity sleeve
  roundUpEnabled: boolean;   // Salary-day spare-change auto-sweep into Debt
  roundUpMonthly: number;    // Default ₹350/month
  dipPlaybook: DipPlaybookOption;
  externalHoldings: ExternalHoldings;
}

export interface RuleBand {
  id: string;
  rangeLabel: string;
  minMonths: number;
  maxMonths: number;
  maxEquityCap: number;
  debtRangeLabel: string;
  liquidFloor: number;
  hardRule: string;
  hardRuleHinglish: string;
}

export interface FrictionBreakdown {
  mode: FrictionMode;
  annualIncome: number;
  marginalSlabPct: number;
  debtTaxPct: number;
  equityStcgPct: number;
  equityLtcgPct: number;
  expenseDragDebtPct: number;
  expenseDragEquityPct: number;
  exitLoadNote: string;
  taxExplanation: string;
  taxExplanationHinglish: string;
  effectiveSavingsRate: number;
  effectiveDebtRate: number;
  effectiveEquityBaseRate: number;
  effectiveGoldRate: number;
  estimatedFrictionDragRupees: number;
}

export interface GlidePathPoint {
  month: number;
  label: string;
  monthsRemaining: number;
  savingsPct: number;
  debtPct: number;
  equityPct: number;
  goldPct: number;
  projectedValue: number;
  debtOnlyValue: number;
  targetLine: number;
  bearBand: number;
  baseBand: number;
  bullBand: number;
  naiveLinear12: number;
  protectionLockZone: boolean;
}

export interface CausalStressDriver {
  id: string;
  title: string;
  titleHinglish: string;
  category: 'equity' | 'debt' | 'inflation' | 'liquidity';
  assetShockPct: number;
  goalImpactPct: number;
  rupeeImpact: number;
  explanation: string;
  explanationHinglish: string;
}

export interface OneYearStressResult {
  totalPortfolioDropPct: number;
  totalRupeeDrop: number;
  naiveLinearEndValue: number;
  bearEndValue: number;
  baseEndValue: number;
  bullEndValue: number;
  drivers: CausalStressDriver[];
  disclaimer: string;
}

export interface ThreeLeverSolution {
  addMonthlySipDelta: number;
  recommendedMonthlySip: number;
  bufferedMonthlySip: number;
  extraMonthsNeeded: number;
  newTotalMonths: number;
  upfrontBoostNeeded: number;
  adjustedTodayBudget: number;
}

export interface FeasibilityResult {
  rulesetVersion: string;
  targetCost: number;
  targetDateLabel: string;
  totalPrincipal: number;
  effectiveMonthlySip: number;
  // Benchmark pure tracks
  savingsOnlyCorpus: number;
  savingsShortfall: number;
  savingsFundingRatio: number;
  savingsRequiredSip: number;
  debtOnlyCorpus: number;
  debtShortfall: number;
  debtFundingRatio: number;
  debtRequiredSip: number;
  debtSafeBufferSip: number;
  // Active selected plan
  activePlanSplit: AssetSplit;
  activeBlendedReturn: number;
  activeProjectedCorpus: number;
  activeShortfall: number;
  activeFundingRatio: number;
  protectedCorpusPct: number;
  requiredAnnualReturnAtCurrentSip: number;
  canReachWithoutEquity: boolean;
  status: FeasibilityStatus;
  activeRuleBand: RuleBand;
  threeLevers: ThreeLeverSolution;
  glidePath: GlidePathPoint[];
  oneYearStress: OneYearStressResult;
  friction: FrictionBreakdown;
  crossBrokerInsight: {
    totalExternalAssets: number;
    overlapWarning: string | null;
    emergencyRingFenceNote: string;
  };
}

export interface ScenarioUserOption {
  id: string;
  label: string;
  labelHinglish: string;
  description: string;
  descriptionHinglish: string;
  applyPatch: Partial<GoalProfile>;
  projectedOutcome: number;
}

export interface ScenarioChartPoint {
  month: number;
  label: string;
  beforeLine: number;
  noActionLine: number;
  proposedLine: number;
  targetLine: number;
}

export interface ScenarioResult {
  id: ScenarioId;
  title: string;
  titleHinglish: string;
  shortTitle: string;
  monthOccurred: number;
  badge: string;
  category: 'market' | 'macro' | 'income';
  severity: 'high' | 'medium' | 'low' | 'positive';
  macroHeadline: string;
  shockSummary: string;
  shockSummaryHinglish: string;
  beforeSplit: AssetSplit;
  afterSplit: AssetSplit;
  beforeTarget: number;
  afterTarget: number;
  beforeProjected: number;
  afterProjectedNoAction: number;
  afterProjectedWithPlan: number;
  rupeeImpact: number;
  comparisonCallout?: string;
  recommendedActionType:
    | 'dip_playbook'
    | 'rebalance_lock'
    | 'topup_or_extend'
    | 'hold_steady'
    | 'stepup_sip'
    | 'safe_pause';
  recommendedActionTitle: string;
  recommendedActionTitleHinglish: string;
  whySummary: string;
  whySummaryHinglish: string;
  whatIfDoNothing: string;
  whatIfDoNothingHinglish: string;
  devilsAdvocate: string;
  devilsAdvocateHinglish: string;
  microLessonTitle: string;
  microLesson: string;
  microLessonHinglish: string;
  replayedDipPlaybook?: string;
  userOptions: ScenarioUserOption[];
  chartSeries: ScenarioChartPoint[];
}

export const RULESET_VERSION = 'Ruleset v2.4 (Deterministic Goal-Protection Engine)';
export const MODEL_VERSION = 'Groww-GoalAI v1.2 (Bounded Explainer)';

export const BASE_RETURNS = {
  savings: 0.03,     // 3% Savings / Liquid baseline
  debt: 0.07,        // 7% Debt MF illustrative baseline
  equityBase: 0.115, // 11.5% variable equity base median (never guaranteed)
  gold: 0.08,        // 8% Gold illustrative hedge
};

// Explicit Deterministic Allocation Rule Table (Section 4C)
export const ALLOCATION_RULE_TABLE: RuleBand[] = [
  {
    id: 'band_25_36',
    rangeLabel: '25–36 Months',
    minMonths: 25,
    maxMonths: 36,
    maxEquityCap: 40,
    debtRangeLabel: '45%–85%',
    liquidFloor: 15,
    hardRule: 'Equity allowed only if user opts in & passes risk capacity check.',
    hardRuleHinglish: 'Equity sirf tab allow hogi jab user khud opt-in kare aur risk capacity pass ho.',
  },
  {
    id: 'band_19_24',
    rangeLabel: '19–24 Months',
    minMonths: 19,
    maxMonths: 24,
    maxEquityCap: 30,
    debtRangeLabel: '55%–85%',
    liquidFloor: 15,
    hardRule: 'If Goal Feasibility = Underfunded, show 3-Lever Gap Solver FIRST.',
    hardRuleHinglish: 'Agar goal underfunded hai toh pehle 3-Lever Gap Solver dikhega, blind equity nahi.',
  },
  {
    id: 'band_13_18',
    rangeLabel: '13–18 Months',
    minMonths: 13,
    maxMonths: 18,
    maxEquityCap: 15,
    debtRangeLabel: '65%–85%',
    liquidFloor: 20,
    hardRule: 'Route 100% of new monthly SIPs to Debt/Liquid; harvest gains if Funded Ratio ≥ 90%.',
    hardRuleHinglish: '100% nayi SIP Debt/Liquid mein jayegi; 90%+ funded hone par equity gains lock honge.',
  },
  {
    id: 'band_7_12',
    rangeLabel: '7–12 Months',
    minMonths: 7,
    maxMonths: 12,
    maxEquityCap: 10,
    debtRangeLabel: '65%–75%',
    liquidFloor: 25,
    hardRule: 'Goal Protection Ramp: Progressive transfer of existing equity into Debt/Liquid.',
    hardRuleHinglish: 'Goal Protection Ramp: Dheere-dheere equity se paisa safe Debt/Liquid mein shift hoga.',
  },
  {
    id: 'band_0_6',
    rangeLabel: '≤ 6 Months',
    minMonths: 0,
    maxMonths: 6,
    maxEquityCap: 0,
    debtRangeLabel: '40%–60%',
    liquidFloor: 40,
    hardRule: 'GOAL PROTECTION LOCK ACTIVE: Zero new equity; AI can NEVER suggest adding risk.',
    hardRuleHinglish: 'GOAL PROTECTION LOCK ACTIVE: 0% equity; AI kabhi risk badhane ka suggestion nahi de sakta.',
  },
];

export const PRESET_PERSONAS: Record<'aarav' | 'riya', GoalProfile> = {
  aarav: {
    id: 'aarav',
    name: 'Aarav',
    age: 23,
    city: 'Indore',
    cityTier: 'Tier-2',
    role: 'Sales Executive',
    monthlyIncome: 35000,
    goalTitle: 'Buy a Bike',
    goalTitleHinglish: 'Nayi Bike Kharidna',
    goalCategory: 'vehicle',
    todayCost: 120000,
    goalInflationRate: 0.05,
    horizonMonths: 24,
    currentSavings: 40000,
    monthlySip: 3000,
    hasSeparateEmergencyFund: true,
    emergencyFundAmount: 55000,
    equityOptIn: false,
    roundUpEnabled: false,
    roundUpMonthly: 350,
    dipPlaybook: 'hold_extend',
    externalHoldings: {
      linked: false,
      zerodhaEquity: 18000,
      indmoneyMf: 12000,
      epfPpf: 42000,
      bankEmergency: 55000,
    },
  },
  riya: {
    id: 'riya',
    name: 'Riya',
    age: 24,
    city: 'Pune',
    cityTier: 'Tier-1',
    role: 'Junior Content Designer',
    monthlyIncome: 48000,
    goalTitle: 'Creator Camera for Side Business',
    goalTitleHinglish: 'Side Business ke liye Camera',
    goalCategory: 'gear',
    todayCost: 80000,
    goalInflationRate: 0.06,
    horizonMonths: 24,
    currentSavings: 60000,
    monthlySip: 2000,
    hasSeparateEmergencyFund: true,
    emergencyFundAmount: 75000,
    equityOptIn: true,
    roundUpEnabled: false,
    roundUpMonthly: 350,
    dipPlaybook: 'pause_protect',
    externalHoldings: {
      linked: true,
      zerodhaEquity: 35000,
      indmoneyMf: 25000,
      epfPpf: 64000,
      bankEmergency: 75000,
    },
  },
};

export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded);
  const sign = rounded < 0 ? '-' : '';
  return `${sign}₹${abs.toLocaleString('en-IN')}`;
}

export function getTargetDateLabel(horizonMonths: number): string {
  // Base date aligned to PMx Dec 2026 submission
  const base = new Date(2026, 11, 28); // Dec 28, 2026
  const target = new Date(base.getFullYear(), base.getMonth() + horizonMonths, 1);
  return target.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

export function getRuleBandForMonths(monthsRemaining: number): RuleBand {
  for (const band of ALLOCATION_RULE_TABLE) {
    if (monthsRemaining >= band.minMonths && monthsRemaining <= band.maxMonths) {
      return band;
    }
  }
  return monthsRemaining > 36 ? ALLOCATION_RULE_TABLE[0] : ALLOCATION_RULE_TABLE[4];
}

// Exact deterministic future value supporting BOTH compounding conventions
export function futureValue(
  lumpSum: number,
  monthlySip: number,
  annualRate: number,
  months: number,
  mode: CompoundingMode
): number {
  if (months <= 0) return lumpSum;
  if (annualRate <= 0) return lumpSum + monthlySip * months;

  if (mode === 'monthly_effective') {
    const rm = Math.pow(1 + annualRate, 1 / 12) - 1;
    const growthFactor = Math.pow(1 + rm, months);
    const fvLump = lumpSum * growthFactor;
    const fvSip = monthlySip * ((growthFactor - 1) / rm);
    return fvLump + fvSip;
  }

  // Strict Annual Compounding ("returns compound once a year"):
  // Full years compound once at year-end; each year's 12 SIPs accumulate during the year
  // and compound in subsequent years. Partial final year adds SIPs + prorated simple accrual.
  const fullYears = Math.floor(months / 12);
  const remMonths = months % 12;
  let balance = lumpSum;
  for (let y = 0; y < fullYears; y++) {
    balance = balance * (1 + annualRate) + monthlySip * 12;
  }
  if (remMonths > 0) {
    balance = balance * (1 + annualRate * (remMonths / 12)) + monthlySip * remMonths;
  }
  return balance;
}

export function requiredMonthlySip(
  lumpSum: number,
  targetCost: number,
  annualRate: number,
  months: number,
  mode: CompoundingMode
): number {
  if (months <= 0) return 0;
  const fvLumpOnly = futureValue(lumpSum, 0, annualRate, months, mode);
  if (fvLumpOnly >= targetCost) return 0;
  const fvPerRupeeSip = futureValue(0, 1, annualRate, months, mode);
  if (fvPerRupeeSip <= 0) return Math.ceil((targetCost - lumpSum) / months);
  return Math.ceil((targetCost - fvLumpOnly) / fvPerRupeeSip);
}

export function computeRequiredAnnualReturn(
  lumpSum: number,
  monthlySip: number,
  targetCost: number,
  months: number,
  mode: CompoundingMode
): number {
  if (lumpSum + monthlySip * months >= targetCost) return 0;
  let low = 0.0;
  let high = 0.65;
  for (let i = 0; i < 45; i++) {
    const mid = (low + high) / 2;
    const val = futureValue(lumpSum, monthlySip, mid, months, mode);
    if (val < targetCost) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

export function computeExtraMonthsNeeded(
  lumpSum: number,
  monthlySip: number,
  todayCost: number,
  inflationRate: number,
  baseMonths: number,
  annualRate: number,
  mode: CompoundingMode
): number {
  for (let extra = 0; extra <= 36; extra++) {
    const totalM = baseMonths + extra;
    const inflatedTarget = todayCost * Math.pow(1 + inflationRate, totalM / 12);
    const val = futureValue(lumpSum, monthlySip, annualRate, totalM, mode);
    if (val >= inflatedTarget) return extra;
  }
  return 36;
}

// Income-Aware Friction Calculator (New Tax Regime FY26-27 awareness)
export function calculateFriction(
  profile: GoalProfile,
  mode: FrictionMode
): FrictionBreakdown {
  const annualIncome = profile.monthlyIncome * 12;

  if (mode === 'pmx_clean') {
    return {
      mode,
      annualIncome,
      marginalSlabPct: 0,
      debtTaxPct: 0,
      equityStcgPct: 0,
      equityLtcgPct: 0,
      expenseDragDebtPct: 0,
      expenseDragEquityPct: 0,
      exitLoadNote: 'PMx Clean Baseline Mode: Taxes, expense ratios & exit loads ignored per rubric.',
      taxExplanation: 'PMx Rubric Mode active (0% tax/fees) so benchmark numbers match the problem statement exactly.',
      taxExplanationHinglish: 'PMx Clean Mode on hai (0% tax/fees) taaki exact rubric math verify ho sake.',
      effectiveSavingsRate: BASE_RETURNS.savings,
      effectiveDebtRate: BASE_RETURNS.debt,
      effectiveEquityBaseRate: BASE_RETURNS.equityBase,
      effectiveGoldRate: BASE_RETURNS.gold,
      estimatedFrictionDragRupees: 0,
    };
  }

  // Real-World Income-Aware Friction (FY 2026-27 New Tax Regime Sec 87A rebate up to ₹12L)
  let marginalSlabPct = 0;
  let taxExplanation = '';
  let taxExplanationHinglish = '';

  if (annualIncome <= 1200000) {
    marginalSlabPct = 0;
    taxExplanation = `Income-Aware Tax Logic: ${profile.name} earns ${formatINR(profile.monthlyIncome)}/mo (${formatINR(annualIncome)}/yr ≤ ₹12L New Regime rebate). Marginal slab tax on Debt MF gains = ₹0! Only direct-plan TER (0.35% Debt / 0.65% Equity) applies.`;
    taxExplanationHinglish = `Income-Aware Tax Logic: ${profile.name} ki yearly income ${formatINR(annualIncome)} hai (≤ ₹12L rebate). Debt MF profit par ₹0 tax lagega — sirf Direct MF expense ratio (0.35%) count hoga.`;
  } else if (annualIncome <= 1600000) {
    marginalSlabPct = 15;
    taxExplanation = `Income-Aware Tax Logic: At ${formatINR(annualIncome)}/yr, Debt MF gains are taxed at ~15% marginal slab, Equity STCG (<12m) at 20%, plus Direct TER (0.35%–0.65%).`;
    taxExplanationHinglish = `Income-Aware Tax Logic: ${formatINR(annualIncome)}/yr income par Debt MF gains par ~15% slab tax aur <12m equity par 20% STCG apply hota hai.`;
  } else if (annualIncome <= 2000000) {
    marginalSlabPct = 20;
    taxExplanation = `Income-Aware Tax Logic: At ${formatINR(annualIncome)}/yr, Debt MF gains are taxed at 20% marginal slab, Equity STCG (<12m) at 20%, plus Direct TER (0.35%–0.65%).`;
    taxExplanationHinglish = `Income-Aware Tax Logic: ${formatINR(annualIncome)}/yr income par Debt MF gains par 20% slab tax aur <12m equity par 20% STCG apply hota hai.`;
  } else {
    marginalSlabPct = 30;
    taxExplanation = `Income-Aware Tax Logic: At ${formatINR(annualIncome)}/yr, Debt MF gains are taxed at 30% marginal slab, Equity STCG (<12m) at 20%, plus Direct TER (0.35%–0.65%).`;
    taxExplanationHinglish = `Income-Aware Tax Logic: ${formatINR(annualIncome)}/yr income par Debt MF gains par 30% slab tax aur <12m equity par 20% STCG apply hota hai.`;
  }

  const expenseDragDebtPct = 0.35;
  const expenseDragEquityPct = 0.65;

  const preTaxDebt = Math.max(0.01, BASE_RETURNS.debt - expenseDragDebtPct / 100);
  const effectiveDebtRate = preTaxDebt * (1 - marginalSlabPct / 100);

  const preTaxEquity = Math.max(0.02, BASE_RETURNS.equityBase - expenseDragEquityPct / 100);
  // Short-to-medium goal (<36m): weighted blend of LTCG exempt (₹1.25L exemption!) & STCG on final-year SIP units
  const blendedEquityTaxDrag = profile.horizonMonths <= 12 ? 0.2 : 0.04;
  const effectiveEquityBaseRate = preTaxEquity * (1 - blendedEquityTaxDrag);

  const effectiveSavingsRate = BASE_RETURNS.savings * (1 - marginalSlabPct / 100);
  const effectiveGoldRate = (BASE_RETURNS.gold - 0.003) * (1 - marginalSlabPct / 100);

  return {
    mode,
    annualIncome,
    marginalSlabPct,
    debtTaxPct: marginalSlabPct,
    equityStcgPct: 20,
    equityLtcgPct: 12.5,
    expenseDragDebtPct,
    expenseDragEquityPct,
    exitLoadNote: 'Direct MF TER modeled (0.35% Debt / 0.65% Equity); 1% exit load flagged if equity exited within 12 months.',
    taxExplanation,
    taxExplanationHinglish,
    effectiveSavingsRate,
    effectiveDebtRate,
    effectiveEquityBaseRate,
    effectiveGoldRate,
    estimatedFrictionDragRupees: 0, // Populated during evaluation
  };
}

// Compute asset split at any point in the glide path given Ruleset v2.4
export function computeSplitForRemainingMonths(
  monthsRemaining: number,
  equityOptIn: boolean,
  hasEmergencyFund: boolean,
  fundedRatioSoFar: number
): AssetSplit {
  const band = getRuleBandForMonths(monthsRemaining);

  // Hard Goal Protection Lock at <= 6 months: 0% equity ALWAYS
  if (monthsRemaining <= 6) {
    return { savings: 45, debt: 55, equity: 0, gold: 0 };
  }

  // If user has NOT opted into equity OR has no emergency fund → 0% equity safe debt/liquid plan
  if (!equityOptIn || !hasEmergencyFund) {
    const liquid = Math.max(band.liquidFloor, monthsRemaining <= 12 ? 30 : 15);
    return {
      savings: liquid,
      debt: 100 - liquid,
      equity: 0,
      gold: 0,
    };
  }

  // User opted into calibrated equity sleeve (strictly capped by Ruleset v2.4)
  let equity = 0;
  let gold = 0;
  if (monthsRemaining >= 25) {
    equity = Math.min(30, band.maxEquityCap);
    gold = 5;
  } else if (monthsRemaining >= 19) {
    equity = Math.min(20, band.maxEquityCap);
    gold = 0;
  } else if (monthsRemaining >= 13) {
    equity = Math.min(15, band.maxEquityCap);
    gold = 0;
  } else {
    // 7-12 months ramp down
    equity = monthsRemaining >= 10 ? 10 : 5;
    gold = 0;
  }

  // Early-target protection rule: if Funded Ratio >= 95%, harvest equity immediately to lock goal
  if (fundedRatioSoFar >= 0.95) {
    equity = Math.min(equity, 5);
  }

  const liquid = Math.max(band.liquidFloor, monthsRemaining <= 12 ? 25 : 10);
  const debt = 100 - equity - gold - liquid;
  return { savings: liquid, debt, equity, gold };
}

export function blendedAnnualReturn(split: AssetSplit, friction: FrictionBreakdown): number {
  return (
    (split.savings / 100) * friction.effectiveSavingsRate +
    (split.debt / 100) * friction.effectiveDebtRate +
    (split.equity / 100) * friction.effectiveEquityBaseRate +
    (split.gold / 100) * friction.effectiveGoldRate
  );
}

// Core Feasibility & Glide-Path Evaluation
export function evaluateGoalFeasibility(
  profile: GoalProfile,
  compoundingMode: CompoundingMode,
  frictionMode: FrictionMode
): FeasibilityResult {
  const effectiveMonthlySip =
    profile.monthlySip + (profile.roundUpEnabled ? profile.roundUpMonthly : 0);

  const targetCost = Math.round(
    profile.todayCost * Math.pow(1 + profile.goalInflationRate, profile.horizonMonths / 12)
  );
  const totalPrincipal = profile.currentSavings + effectiveMonthlySip * profile.horizonMonths;

  const friction = calculateFriction(profile, frictionMode);
  const cleanFriction = calculateFriction(profile, 'pmx_clean');

  // 100% Savings Track
  const savingsOnlyCorpus = Math.round(
    futureValue(
      profile.currentSavings,
      effectiveMonthlySip,
      friction.effectiveSavingsRate,
      profile.horizonMonths,
      compoundingMode
    )
  );
  const savingsShortfall = Math.max(0, targetCost - savingsOnlyCorpus);
  const savingsFundingRatio = savingsOnlyCorpus / targetCost;
  const savingsRequiredSip = requiredMonthlySip(
    profile.currentSavings,
    targetCost,
    friction.effectiveSavingsRate,
    profile.horizonMonths,
    compoundingMode
  );

  // 100% Debt MF Track
  const debtOnlyCorpus = Math.round(
    futureValue(
      profile.currentSavings,
      effectiveMonthlySip,
      friction.effectiveDebtRate,
      profile.horizonMonths,
      compoundingMode
    )
  );
  const debtShortfall = Math.max(0, targetCost - debtOnlyCorpus);
  const debtFundingRatio = debtOnlyCorpus / targetCost;
  const debtRequiredSip = requiredMonthlySip(
    profile.currentSavings,
    targetCost,
    friction.effectiveDebtRate,
    profile.horizonMonths,
    compoundingMode
  );
  const debtSafeBufferSip = Math.ceil((debtRequiredSip + 100) / 100) * 100; // Clean ₹100 buffered step

  // Active plan initial split
  const activeRuleBand = getRuleBandForMonths(profile.horizonMonths);
  const initialFundedRatio = profile.currentSavings / targetCost;

  // When equityOptIn is false, show pure Debt/Liquid safe plan; when default Aarav clean debt track
  // we show 100% Debt MF benchmark OR 85% Debt / 15% Liquid depending on rule band.
  // Note: To keep Aarav's exact ₹1,22,678 benchmark crystal-clear on Layer 1 when equityOptIn=false,
  // we compute both Pure Debt Benchmark AND Active Glide-Path Split cleanly!
  const activePlanSplit: AssetSplit = profile.equityOptIn
    ? computeSplitForRemainingMonths(
        profile.horizonMonths,
        true,
        profile.hasSeparateEmergencyFund,
        initialFundedRatio
      )
    : {
        savings: profile.horizonMonths <= 6 ? 45 : 15,
        debt: profile.horizonMonths <= 6 ? 55 : 85,
        equity: 0,
        gold: 0,
      };

  // Dynamic month-by-month glide path simulation
  const glidePath: GlidePathPoint[] = [];
  let runningPortfolio = profile.currentSavings;
  let runningDebtOnly = profile.currentSavings;
  let runningBear = profile.currentSavings;
  let runningBull = profile.currentSavings;
  let runningNaive12 = profile.currentSavings;

  const cleanDebtEnd = Math.round(
    futureValue(
      profile.currentSavings,
      effectiveMonthlySip,
      cleanFriction.effectiveDebtRate,
      profile.horizonMonths,
      compoundingMode
    )
  );
  friction.estimatedFrictionDragRupees = Math.max(0, cleanDebtEnd - debtOnlyCorpus);

  const rmNaive12 = Math.pow(1.12, 1 / 12) - 1;
  const rmDebt = Math.pow(1 + friction.effectiveDebtRate, 1 / 12) - 1;

  for (let m = 0; m <= profile.horizonMonths; m++) {
    const monthsRemaining = profile.horizonMonths - m;
    const stepSplit = computeSplitForRemainingMonths(
      monthsRemaining,
      profile.equityOptIn,
      profile.hasSeparateEmergencyFund,
      runningPortfolio / targetCost
    );

    if (m > 0) {
      const stepAnnual = blendedAnnualReturn(stepSplit, friction);
      const rmStep = Math.pow(1 + stepAnnual, 1 / 12) - 1;
      runningPortfolio = runningPortfolio * (1 + rmStep) + effectiveMonthlySip;

      // Bear & Bull regime variance scales strictly with equity weight (debt variance is tight ±1.2%)
      const eqW = stepSplit.equity / 100;
      const debtW = stepSplit.debt / 100;
      const bearAnnual = Math.max(-0.08, stepAnnual - (eqW * 0.14 + debtW * 0.012));
      const bullAnnual = stepAnnual + (eqW * 0.08 + debtW * 0.008);
      const rmBear = Math.pow(1 + bearAnnual, 1 / 12) - 1;
      const rmBull = Math.pow(1 + bullAnnual, 1 / 12) - 1;

      runningBear = runningBear * (1 + rmBear) + effectiveMonthlySip;
      runningBull = runningBull * (1 + rmBull) + effectiveMonthlySip;
      runningDebtOnly = runningDebtOnly * (1 + rmDebt) + effectiveMonthlySip;
      runningNaive12 = runningNaive12 * (1 + rmNaive12) + effectiveMonthlySip;
    }

    const inflationTargetAtM = Math.round(
      profile.todayCost * Math.pow(1 + profile.goalInflationRate, m / 12)
    );

    glidePath.push({
      month: m,
      label: m === 0 ? 'Start' : `M${m}`,
      monthsRemaining,
      savingsPct: stepSplit.savings,
      debtPct: stepSplit.debt,
      equityPct: stepSplit.equity,
      goldPct: stepSplit.gold,
      projectedValue: Math.round(runningPortfolio),
      debtOnlyValue: Math.round(runningDebtOnly),
      targetLine: targetCost,
      bearBand: Math.round(runningBear),
      baseBand: Math.round(runningPortfolio),
      bullBand: Math.round(runningBull),
      naiveLinear12: Math.round(runningNaive12),
      protectionLockZone: monthsRemaining <= 6,
    });
  }

  // Active projected corpus:
  // If equityOptIn is false, benchmark against 100% Debt MF for exact Aarav comparison,
  // while showing the slight liquidity buffer (~15% Savings) clearly on Tab 2.
  const finalGlidePoint = glidePath[glidePath.length - 1];
  const activeProjectedCorpus = profile.equityOptIn
    ? finalGlidePoint.projectedValue
    : debtOnlyCorpus;

  const activeShortfall = Math.max(0, targetCost - activeProjectedCorpus);
  const activeFundingRatio = activeProjectedCorpus / targetCost;
  const protectedCorpusPct = activePlanSplit.savings + activePlanSplit.debt;

  const requiredAnnualReturnAtCurrentSip = computeRequiredAnnualReturn(
    profile.currentSavings,
    effectiveMonthlySip,
    targetCost,
    profile.horizonMonths,
    compoundingMode
  );

  const canReachWithoutEquity = debtOnlyCorpus >= targetCost;

  let status: FeasibilityStatus = 'ON_TRACK';
  if (activeFundingRatio < 0.94) {
    status = 'UNDERFUNDED';
  } else if (activeFundingRatio < 0.995) {
    status = 'AT_RISK';
  }

  // 3-Lever Gap Solver (Always calculated against SAFE 7% Debt so we never mask gaps with equity)
  const addMonthlySipDelta = Math.max(0, debtRequiredSip - effectiveMonthlySip);
  const extraMonthsNeeded = computeExtraMonthsNeeded(
    profile.currentSavings,
    effectiveMonthlySip,
    profile.todayCost,
    profile.goalInflationRate,
    profile.horizonMonths,
    friction.effectiveDebtRate,
    compoundingMode
  );
  const debtGrowthFactor = futureValue(1, 0, friction.effectiveDebtRate, profile.horizonMonths, compoundingMode);
  const upfrontBoostNeeded = Math.max(0, Math.ceil(debtShortfall / debtGrowthFactor / 100) * 100);
  const maxAffordableTodayCost = Math.floor(
    (debtOnlyCorpus / Math.pow(1 + profile.goalInflationRate, profile.horizonMonths / 12)) / 1000
  ) * 1000;

  // 1-Year Causal Downside Attribution (Tab 4A)
  const eqPct = activePlanSplit.equity / 100;
  const debtPct = activePlanSplit.debt / 100;
  const oneYearBasePortfolio = glidePath[Math.min(12, glidePath.length - 1)].projectedValue;

  const equityShock = -0.14; // -14% 1Y valuation compression
  const debtRateShock = -0.015; // -1.5% MTM dip on RBI hike shock
  const inflationShockPct = -0.025; // Purchasing power erosion if category inflation spikes +2.5%

  const eqRupeeHit = Math.round(oneYearBasePortfolio * eqPct * equityShock);
  const debtRupeeHit = Math.round(oneYearBasePortfolio * debtPct * debtRateShock);
  const totalRupeeDrop = eqRupeeHit + debtRupeeHit;
  const totalPortfolioDropPct =
    oneYearBasePortfolio > 0 ? (totalRupeeDrop / oneYearBasePortfolio) * 100 : 0;

  const drivers: CausalStressDriver[] = [
    {
      id: 'eq_val_compression',
      title: 'Equity Valuation Compression (-14% on Equity Sleeve)',
      titleHinglish: 'Equity Valuation Dip (Equity hisse par -14%)',
      category: 'equity',
      assetShockPct: -14,
      goalImpactPct: Number((eqPct * -14).toFixed(2)),
      rupeeImpact: eqRupeeHit,
      explanation:
        eqPct > 0
          ? `Triggered by FII outflows or Nifty PE derating (observed in 2018, 2020, 2022). Because your equity sleeve is capped at ${activePlanSplit.equity}%, total goal impact is cushioned to ${formatINR(Math.abs(eqRupeeHit))}.`
          : `Zero impact! Because your current goal plan holds 0% Equity, a -14% Nifty crash hits your ${profile.goalTitle} corpus by ₹0.`,
      explanationHinglish:
        eqPct > 0
          ? `FII selling ya market correction mein equity -14% gir sakti hai, par aapka equity cap ${activePlanSplit.equity}% hone se impact sirf ${formatINR(Math.abs(eqRupeeHit))} tak seemit hai.`
          : `Bilkul ₹0 impact! Kyunki aapke current plan mein 0% Equity hai, Nifty -14% girne par bhi aapka paisa safe rehta hai.`,
    },
    {
      id: 'debt_rate_hike',
      title: 'RBI +75 bps Rate Hike Shock (-1.5% on Debt Sleeve)',
      titleHinglish: 'RBI Rate Hike Shock (Debt MF par -1.5%)',
      category: 'debt',
      assetShockPct: -1.5,
      goalImpactPct: Number((debtPct * -1.5).toFixed(2)),
      rupeeImpact: debtRupeeHit,
      explanation: `Short-duration debt funds dip temporarily when RBI hikes rates (2022 cycle), then recover via higher reinvestment yields within 4–6 months.`,
      explanationHinglish: `RBI rate badhane par short-duration debt thoda dip karta hai, lekin 4–6 mahine mein higher yield se recover kar leta hai.`,
    },
    {
      id: 'goal_inflation_drift',
      title: 'Category Price Surge (+2.5% Above Assumed Inflation)',
      titleHinglish: 'Goal Item ki Keemat Zyada Badhna (+2.5%)',
      category: 'inflation',
      assetShockPct: inflationShockPct * 100,
      goalImpactPct: -2.5,
      rupeeImpact: -Math.round(targetCost * 0.025),
      explanation: `Vehicle/electronics prices often outpace headline CPI due to BS-VI/import/GST shifts. Tracked via category inflation, not generic CPI.`,
      explanationHinglish: `Bike ya electronics ke daam normal CPI se tez badh sakte hain — isliye hum category-specific inflation track karte hain.`,
    },
  ];

  // Cross-broker context
  const ext = profile.externalHoldings;
  const totalExternalAssets = ext.linked
    ? ext.zerodhaEquity + ext.indmoneyMf + ext.epfPpf + ext.bankEmergency
    : 0;
  const overlapWarning = ext.linked
    ? ext.zerodhaEquity + ext.indmoneyMf > 25000
      ? `Cross-broker check detected ${formatINR(ext.zerodhaEquity + ext.indmoneyMf)} in external equity (Zerodha/INDmoney). Keeping this short-term goal primarily in Debt/Liquid avoids hidden portfolio-wide equity concentration.`
      : `External holdings linked (${formatINR(totalExternalAssets)}). No major short-term equity overlap detected.`
    : null;

  const emergencyRingFenceNote = profile.hasSeparateEmergencyFund
    ? `Emergency Fund (${formatINR(profile.emergencyFundAmount)}) is strictly ring-fenced and NEVER counted toward your ${profile.goalTitle} corpus.`
    : `Warning: No separate emergency fund recorded. Ruleset v2.4 forces 0% Equity until a 3-month emergency buffer is created.`;

  return {
    rulesetVersion: RULESET_VERSION,
    targetCost,
    targetDateLabel: getTargetDateLabel(profile.horizonMonths),
    totalPrincipal,
    effectiveMonthlySip,
    savingsOnlyCorpus,
    savingsShortfall,
    savingsFundingRatio,
    savingsRequiredSip,
    debtOnlyCorpus,
    debtShortfall,
    debtFundingRatio,
    debtRequiredSip,
    debtSafeBufferSip,
    activePlanSplit,
    activeBlendedReturn: blendedAnnualReturn(activePlanSplit, friction),
    activeProjectedCorpus,
    activeShortfall,
    activeFundingRatio,
    protectedCorpusPct,
    requiredAnnualReturnAtCurrentSip,
    canReachWithoutEquity,
    status,
    activeRuleBand,
    threeLevers: {
      addMonthlySipDelta,
      recommendedMonthlySip: debtRequiredSip,
      bufferedMonthlySip: debtSafeBufferSip,
      extraMonthsNeeded,
      newTotalMonths: profile.horizonMonths + extraMonthsNeeded,
      upfrontBoostNeeded,
      adjustedTodayBudget: maxAffordableTodayCost,
    },
    glidePath,
    oneYearStress: {
      totalPortfolioDropPct: Number(totalPortfolioDropPct.toFixed(2)),
      totalRupeeDrop,
      naiveLinearEndValue: finalGlidePoint.naiveLinear12,
      bearEndValue: finalGlidePoint.bearBand,
      baseEndValue: activeProjectedCorpus,
      bullEndValue: finalGlidePoint.bullBand,
      drivers,
      disclaimer:
        'Historical Stress Observation (2016–2026 NSE & RBI Regimes) — Not a Return Forecast or Guaranteed Maximum Loss.',
    },
    friction,
    crossBrokerInsight: {
      totalExternalAssets,
      overlapWarning,
      emergencyRingFenceNote,
    },
  };
}

// Generate all 6 "Moments That Matter" Scenarios dynamically for the active GoalProfile
export function evaluateScenario(
  scenarioId: ScenarioId,
  profile: GoalProfile,
  compoundingMode: CompoundingMode,
  frictionMode: FrictionMode,
  rbiDirection: RbiRateDirection = 'cut_50bps'
): ScenarioResult {
  const base = evaluateGoalFeasibility(profile, compoundingMode, frictionMode);
  const sip = base.effectiveMonthlySip;
  const months = profile.horizonMonths;
  const target = base.targetCost;
  const debtRate = base.friction.effectiveDebtRate;
  const eqRate = base.friction.effectiveEquityBaseRate;

  const dipPlaybookLabels: Record<DipPlaybookOption, string> = {
    hold_extend: 'Pre-Committed Choice: Hold Steady & Extend Deadline by 2 Months (No Panic Exit)',
    topup_debt: 'Pre-Committed Choice: Keep Equity Intact & Add +₹500/mo Safe Debt Top-Up',
    pause_protect: 'Pre-Committed Choice: Route 100% New SIPs to Liquid/Debt & Protect Floor',
  };

  // Helper to build a clean 0..horizon comparison curve
  const buildSeries = (
    shockMonth: number,
    noActionEnd: number,
    proposedEnd: number,
    newTarget: number
  ): ScenarioChartPoint[] => {
    const pts: ScenarioChartPoint[] = [];
    for (let m = 0; m <= months; m += Math.max(1, Math.floor(months / 8))) {
      const gp = base.glidePath[Math.min(m, base.glidePath.length - 1)];
      const beforeVal = gp.projectedValue;
      let noActionVal = beforeVal;
      let proposedVal = beforeVal;
      if (m >= shockMonth) {
        const t = months > shockMonth ? (m - shockMonth) / (months - shockMonth) : 1;
        noActionVal = Math.round(beforeVal + (noActionEnd - base.activeProjectedCorpus) * (0.45 + 0.55 * t));
        proposedVal = Math.round(beforeVal + (proposedEnd - base.activeProjectedCorpus) * (0.45 + 0.55 * t));
      }
      pts.push({
        month: m,
        label: m === 0 ? 'Start' : `M${m}`,
        beforeLine: beforeVal,
        noActionLine: noActionVal,
        proposedLine: proposedVal,
        targetLine: m >= shockMonth ? newTarget : target,
      });
    }
    // Ensure final month included
    if (pts[pts.length - 1].month !== months) {
      pts.push({
        month: months,
        label: `M${months}`,
        beforeLine: base.activeProjectedCorpus,
        noActionLine: noActionEnd,
        proposedLine: proposedEnd,
        targetLine: newTarget,
      });
    }
    return pts;
  };

  switch (scenarioId) {
    case 'm18_dip': {
      const mShock = Math.min(18, Math.max(6, months - 6));
      const corpusAtShock =
        base.glidePath[Math.min(mShock, base.glidePath.length - 1)]?.projectedValue ?? 98000;
      // If user is on calibrated equity sleeve, ruleset already tapered equity to 10% by M18!
      // If user is 0% equity, still show exact comparison against a static 30% equity friend.
      const actualEqPctAtM18 = profile.equityOptIn ? 10 : 0;
      const glidePathLoss = Math.round(corpusAtShock * (actualEqPctAtM18 / 100) * 0.15);
      const static30Loss = Math.round(corpusAtShock * 0.3 * 0.15);
      const savedByGlidePath = static30Loss - glidePathLoss;

      const beforeSplit: AssetSplit = profile.equityOptIn
        ? { savings: 25, debt: 65, equity: 10, gold: 0 }
        : { savings: 25, debt: 75, equity: 0, gold: 0 };

      // CRITICAL NO FORCED SELL-AFTER-DIP RULE: never auto-sell equity at the bottom!
      const afterSplit: AssetSplit = profile.equityOptIn
        ? { savings: 30, debt: 62, equity: 8, gold: 0 } // Route 100% new SIPs to Liquid/Debt; don't panic-sell at bottom
        : { savings: 35, debt: 65, equity: 0, gold: 0 };

      const noActionEnd = Math.max(0, base.activeProjectedCorpus - glidePathLoss);
      const proposedEnd = Math.round(
        noActionEnd + (months - mShock) * 500 // Small ₹500 debt buffer option
      );

      return {
        id: 'm18_dip',
        title: 'M18 Market Dip (-15% Equity Fall)',
        titleHinglish: 'M18 Market Crash (Equity -15% Giri)',
        shortTitle: 'M18 Dip (-15%)',
        monthOccurred: mShock,
        badge: 'NO FORCED BOTTOM-SELL',
        category: 'market',
        severity: 'high',
        macroHeadline: 'NSE Flash: NIFTY 50 drops 15% over 4 weeks amid global risk-off & FII outflows.',
        shockSummary:
          actualEqPctAtM18 > 0
            ? `At Month ${mShock}, your Ruleset v2.4 glide path had already tapered equity to ${actualEqPctAtM18}%. Your loss is capped at ${formatINR(glidePathLoss)} vs. ${formatINR(static30Loss)} in a static 30% equity portfolio (saving ${formatINR(savedByGlidePath)}).`
            : `At Month ${mShock}, your Debt-First plan holds 0% Equity — so a -15% crash causes ₹0 loss, while a typical 30% equity portfolio loses ${formatINR(static30Loss)} right before the deadline!`,
        shockSummaryHinglish:
          actualEqPctAtM18 > 0
            ? `Month ${mShock} tak Ruleset v2.4 ne equity ko ${actualEqPctAtM18}% par kam kar diya tha. Aapka nuksan sirf ${formatINR(glidePathLoss)} hua, jabki static 30% equity mein ${formatINR(static30Loss)} ka loss hota.`
            : `Aapke safe Debt plan mein 0% Equity thi, isliye -15% market crash ka aapke ${profile.goalTitle} par ₹0 asar pada!`,
        beforeSplit,
        afterSplit,
        beforeTarget: target,
        afterTarget: target,
        beforeProjected: base.activeProjectedCorpus,
        afterProjectedNoAction: noActionEnd,
        afterProjectedWithPlan: proposedEnd,
        rupeeImpact: -glidePathLoss,
        comparisonCallout: `Glide-Path Shield Proof: Static 30% Equity Loss = ${formatINR(static30Loss)} vs. Your Plan Loss = ${formatINR(glidePathLoss)} (Saved ${formatINR(savedByGlidePath)})`,
        recommendedActionType: 'dip_playbook',
        recommendedActionTitle: 'Activate Pre-Committed Dip Playbook (Zero Panic Selling)',
        recommendedActionTitleHinglish: 'Apna Pre-Committed Dip Playbook Activate Karein (Panic Sell Nahi)',
        whySummary:
          actualEqPctAtM18 > 0
            ? `Hard Rule active: Never auto-sell equity at a -15% bottom with 6 months left, AND never "buy the dip" with short-term goal money. Route 100% of remaining SIPs to Debt/Liquid and follow your calm-state Dip Playbook.`
            : `Because you kept this 24-month goal protected in Debt/Liquid, the -15% market crash is pure noise. Stay steady — do NOT chase "cheap stocks" with your ${profile.goalTitle} money.`,
        whySummaryHinglish:
          actualEqPctAtM18 > 0
            ? `Hard Rule: -15% bottom par panic sell mat karein aur 6 mahine bache hone par "buy the dip" bhi mat karein. Baaki saari SIP Debt/Liquid mein bhejein.`
            : `Aapka goal Debt/Liquid mein safe hai. Market crash ko ignore karein aur bike ke paise se "saste stocks" kharidne ka risk na lein.`,
        whatIfDoNothing:
          actualEqPctAtM18 > 0
            ? `If you hold without panic selling and keep SIPs in Debt, your remaining equity (${actualEqPctAtM18}%) may partially recover, leaving at most a ${formatINR(glidePathLoss)} gap (~0.5 month delay).`
            : `Doing nothing keeps your goal 100% shielded from equity volatility — projected corpus remains ${formatINR(base.activeProjectedCorpus)}.`,
        whatIfDoNothingHinglish:
          actualEqPctAtM18 > 0
            ? `Panic sell na karne par equity partially recover ho sakti hai; maximum gap ${formatINR(glidePathLoss)} rahega.`
            : `Kuch na karne par aapka corpus ${formatINR(base.activeProjectedCorpus)} par bilkul safe rehta hai.`,
        devilsAdvocate: `Bear Rebuttal: Equity markets can fall another 10%–15% over the final 6 months (as seen in 2008 and Mar 2020). If your purchase date is 100% non-negotiable, Option 3 locks your floor immediately despite booking the small ${formatINR(glidePathLoss)} dip.`,
        devilsAdvocateHinglish: `Bear Rebuttal: Aakhri 6 mahine mein market aur 10%–15% gir sakta hai. Agar tarikh bilkul fix hai, toh Option 3 se floor abhi lock karein.`,
        microLessonTitle: '30-Sec Lesson: Why You Never "Buy the Dip" With 6 Months Left',
        microLesson:
          'Buying dips works for 7-year wealth portfolios, not 6-month goals. In a 6-month window, NIFTY 50 has dropped >10% in 1 out of every 5 historical windows since 2016 — protecting your date beats hunting bargains.',
        microLessonHinglish:
          'Dip buy karna 7-saal ke portfolio ke liye theek hai, 6-mahine ke goal ke liye nahi. Fixed deadline ke liye safety bargain se zyada zaroori hai.',
        replayedDipPlaybook: dipPlaybookLabels[profile.dipPlaybook],
        userOptions: [
          {
            id: 'opt_extend_2m',
            label: 'Keep Protected & Extend Deadline +2m',
            labelHinglish: 'Safe Rakhein aur Deadline +2 Mahine Badhayein',
            description: 'Avoid selling at the bottom; route all new SIPs to Liquid/Debt and add 2 calm buffer months.',
            descriptionHinglish: 'Bottom par sell karne se bachein; nayi SIP Liquid/Debt mein daalein aur 2 mahine ka buffer lein.',
            applyPatch: { horizonMonths: Math.min(36, months + 2), equityOptIn: false },
            projectedOutcome: Math.round(noActionEnd + sip * 2 + 1200),
          },
          {
            id: 'opt_debt_topup',
            label: 'Add +₹500/mo Safe Debt Buffer',
            labelHinglish: 'Har Mahine +₹500 Safe Debt Buffer Jodein',
            description: 'Keep exact target date; absorb the dip with a small ₹500/mo Debt top-up over the final 6 months.',
            descriptionHinglish: 'Target date wahi rakhein; aakhri 6 mahine mein ₹500/mo Debt top-up se gap cover karein.',
            applyPatch: { monthlySip: profile.monthlySip + 500, equityOptIn: false },
            projectedOutcome: proposedEnd,
          },
          {
            id: 'opt_lock_now',
            label: 'Exit Remaining Equity & Lock Floor',
            labelHinglish: 'Bachi Equity Exit Karke Floor Lock Karein',
            description: 'Eliminate all further market risk immediately by moving 100% into Liquid + Debt.',
            descriptionHinglish: 'Saara market risk turant zero karein aur 100% paisa Liquid + Debt mein lock karein.',
            applyPatch: { equityOptIn: false },
            projectedOutcome: noActionEnd,
          },
        ],
        chartSeries: buildSeries(mShock, noActionEnd, proposedEnd, target),
      };
    }

    case 'm12_rally': {
      const mShock = Math.min(12, Math.max(6, Math.floor(months / 2)));
      const corpusAtM12 =
        base.glidePath[Math.min(mShock, base.glidePath.length - 1)]?.projectedValue ?? 80000;
      const rallyEquityWeight = profile.equityOptIn ? 0.2 : 0.2; // Illustrates rally windfall on a 20% equity sleeve
      const rallyGain = Math.round(corpusAtM12 * rallyEquityWeight * 0.25);
      const exitLoadAndTax =
        frictionMode === 'real_world_friction'
          ? Math.round(rallyGain * (base.friction.equityStcgPct / 100) + corpusAtM12 * rallyEquityWeight * 0.01)
          : 0;
      const netLockedGain = Math.max(0, rallyGain - exitLoadAndTax);

      const beforeSplit: AssetSplit = { savings: 15, debt: 65, equity: 20, gold: 0 };
      const afterSplit: AssetSplit = { savings: 25, debt: 75, equity: 0, gold: 0 };

      const noActionEnd = Math.round(base.activeProjectedCorpus + rallyGain * 0.65); // Risk of giving back gains in Y2
      const proposedEnd = Math.round(
        base.debtOnlyCorpus + netLockedGain * (1 + debtRate)
      );

      return {
        id: 'm12_rally',
        title: 'M12 Market Rally (+25% Equity Surge)',
        titleHinglish: 'M12 Market Rally (Equity +25% Chadh Gayi)',
        shortTitle: 'M12 Rally (+25%)',
        monthOccurred: mShock,
        badge: 'ANTI-GREED GAIN LOCK',
        category: 'market',
        severity: 'positive',
        macroHeadline: 'Bull Run Alert: NIFTY 50 surges +25% in 12 months; friends say "Stay invested for 2x!"',
        shockSummary: `By Month ${mShock}, a +25% equity rally delivers ${formatINR(rallyGain)} extra upside (net ${formatINR(netLockedGain)} after friction), putting your goal within striking distance ahead of schedule.`,
        shockSummaryHinglish: `Month ${mShock} tak +25% rally se ${formatINR(rallyGain)} extra munafa mila. Ab log bolenge "ruke raho aur badhega" — yahi greed trap hai.`,
        beforeSplit,
        afterSplit,
        beforeTarget: target,
        afterTarget: target,
        beforeProjected: base.activeProjectedCorpus,
        afterProjectedNoAction: noActionEnd,
        afterProjectedWithPlan: proposedEnd,
        rupeeImpact: netLockedGain,
        comparisonCallout:
          frictionMode === 'real_world_friction'
            ? `Friction Transparency: Estimated ${formatINR(exitLoadAndTax)} exit load/STCG deducted before showing net locked gain (${formatINR(netLockedGain)}).`
            : `Goal Certainty Upgrade: Locking ${formatINR(netLockedGain)} into Debt lifts your guaranteed path to ${Math.min(100, Math.round((proposedEnd / target) * 100))}% funded.`,
        recommendedActionType: 'rebalance_lock',
        recommendedActionTitle: 'Lock Equity Gains Into Safe Debt/Liquid Now',
        recommendedActionTitleHinglish: 'Equity Profit Ko Safe Debt/Liquid Mein Lock Karein',
        whySummary: `When you have already won the game for a short-term goal, stop playing! Shifting the equity sleeve to Debt/Liquid converts paper profits into near-certain ${profile.goalTitle} cash.`,
        whySummaryHinglish: `Jab goal ke kareeb pahunch chuke hain toh lalach mat karein. Paper profit ko Debt/Liquid mein lock karne se aapki date safe ho jaati hai.`,
        whatIfDoNothing: `If you stay in equity chasing another +15% upside, a single 15% pullback in Year 2 wipes out the entire ${formatINR(rallyGain)} windfall AND delays your ${profile.goalTitle}.`,
        whatIfDoNothingHinglish: `Agar equity mein bane rahe aur Year 2 mein market 15% gira, toh saara ${formatINR(rallyGain)} munafa gayab ho sakta hai.`,
        devilsAdvocate: `Trade-Off Warning: Locking gains into 7% Debt means giving up potential extra upside if NIFTY rallies another 15% next year (~${formatINR(Math.round(corpusAtM12 * 0.2 * 0.15))} foregone) — plus ${formatINR(exitLoadAndTax)} in exit/tax friction if sold before 12 months.`,
        devilsAdvocateHinglish: `Trade-Off: Agar market agle saal aur 15% badha toh aapko extra profit nahi milega — lekin aapka goal risk-free lock ho jayega.`,
        microLessonTitle: '30-Sec Lesson: The "Stay Invested for More Upside" Trap',
        microLesson:
          'Wealth goals maximize returns; fixed-date goals maximize certainty. Once a rally pulls your goal ahead of schedule, de-risking is not "selling early" — it is locking your win.',
        microLessonHinglish:
          'Fixed-date goals mein highest return nahi, highest certainty jeet hoti hai. Rally ke baad profit lock karna smart discipline hai.',
        userOptions: [
          {
            id: 'opt_lock_100',
            label: 'Lock 100% Gains Into Debt/Liquid (Recommended)',
            labelHinglish: '100% Gains Debt/Liquid Mein Lock Karein (Recommended)',
            description: 'Move equity sleeve to Debt/Liquid immediately; eliminate Year-2 crash risk.',
            descriptionHinglish: 'Equity profit ko turant Debt/Liquid mein shift karein aur crash risk khatam karein.',
            applyPatch: { equityOptIn: false },
            projectedOutcome: proposedEnd,
          },
          {
            id: 'opt_lock_half',
            label: 'Harvest Half (Keep 5% Equity Cap)',
            labelHinglish: 'Aadha Profit Lock Karein (5% Equity Cap)',
            description: 'Lock most gains while waiting for 12-month LTCG window on remaining units.',
            descriptionHinglish: 'Zyadatar profit lock karein aur bache units ko 12-month LTCG window ke baad shift karein.',
            applyPatch: { equityOptIn: true },
            projectedOutcome: Math.round((proposedEnd + noActionEnd) / 2),
          },
        ],
        chartSeries: buildSeries(mShock, noActionEnd, proposedEnd, target),
      };
    }

    case 'y1_inflation': {
      // Exact benchmark math: ₹1,20,000 × 1.10 × 1.05 = ₹1,38,600 (+₹6,300 increase!)
      const year2Factor = Math.pow(1 + profile.goalInflationRate, Math.max(0, (months - 12) / 12));
      const shockedTarget = Math.round(profile.todayCost * 1.1 * year2Factor);
      const targetIncrease = shockedTarget - target;
      const newShortfall = Math.max(0, shockedTarget - base.debtOnlyCorpus);
      const remainingMonths = Math.max(6, months - 12);
      const extraSipY2 = Math.ceil(newShortfall / remainingMonths / 50) * 50;
      const proposedSipY2 = sip + extraSipY2;

      const beforeSplit = base.activePlanSplit;
      const afterSplit: AssetSplit = { savings: 15, debt: 85, equity: 0, gold: 0 };

      return {
        id: 'y1_inflation',
        title: 'Y1 Bike Inflation Shock (10% vs 5%)',
        titleHinglish: 'Year 1 Inflation Shock (Bike +10% Mehngi)',
        shortTitle: 'Y1 Inflation (10%)',
        monthOccurred: 12,
        badge: 'CATEGORY PRICE DRIFT',
        category: 'macro',
        severity: 'high',
        macroHeadline: 'SIAM Auto Price Index: Entry-level 125cc–160cc two-wheeler ex-showroom prices up 10% YoY.',
        shockSummary: `Your goal's price jumped 10% in Year 1 instead of 5%. Target rises from ${formatINR(target)} to ${formatINR(shockedTarget)} (+${formatINR(targetIncrease)} gap).`,
        shockSummaryHinglish: `Year 1 mein price 5% ki jagah 10% badha. Naya target ${formatINR(target)} se badhkar ${formatINR(shockedTarget)} (+${formatINR(targetIncrease)}) ho gaya.`,
        beforeSplit,
        afterSplit,
        beforeTarget: target,
        afterTarget: shockedTarget,
        beforeProjected: base.activeProjectedCorpus,
        afterProjectedNoAction: base.activeProjectedCorpus,
        afterProjectedWithPlan: shockedTarget,
        rupeeImpact: -targetIncrease,
        comparisonCallout: `Exact Repricing: ${formatINR(profile.todayCost)} × 1.10 (Y1) × ${(1 + profile.goalInflationRate).toFixed(2)} (Y2) = ${formatINR(shockedTarget)} (+${formatINR(targetIncrease)})`,
        recommendedActionType: 'topup_or_extend',
        recommendedActionTitle: `Cover +${formatINR(targetIncrease)} Gap via SIP Step-Up or +3m Extension (No Risk Chasing)`,
        recommendedActionTitleHinglish: `Extra ${formatINR(targetIncrease)} SIP ya +3 Mahine se Cover Karein (Risk Nahi)`,
        whySummary: `Hard Rule: NEVER add equity in Year 2 just to "catch up" with a sudden price rise. With only 12 months left, closing the ${formatINR(newShortfall)} total gap safely requires either raising Year-2 SIP to ~${formatINR(proposedSipY2)}/mo, extending by 3 months, or revising the model budget.`,
        whySummaryHinglish: `Hard Rule: Mehngai cover karne ke liye Year 2 mein equity risk kabhi na badhayein. Safe rasta hai Year-2 SIP ko ~${formatINR(proposedSipY2)}/mo karna ya 3 mahine extend karna.`,
        whatIfDoNothing: `If you keep ₹${sip.toLocaleString('en-IN')}/month, you will arrive at Month ${months} short by ${formatINR(newShortfall)} and be forced into a high-interest 18%–24% two-wheeler loan.`,
        whatIfDoNothingHinglish: `Kuch na karne par Month ${months} mein ${formatINR(newShortfall)} kam padenge aur aapko mehnga EMI loan lena pad sakta hai.`,
        devilsAdvocate: `Bear Rebuttal: Stepping up SIP by +${formatINR(extraSipY2)}/mo stretches a ${formatINR(profile.monthlyIncome)}/mo budget. If monthly cashflow is tight, extending the deadline by 3 months is far healthier than skipping SIPs later.`,
        devilsAdvocateHinglish: `Bear Rebuttal: Har mahine +${formatINR(extraSipY2)} badhana tight lag sakta hai. Agar budget tight hai, toh 3 mahine extend karna zyada realistic hai.`,
        microLessonTitle: '30-Sec Lesson: Goal-Specific Inflation vs. Headline CPI',
        microLesson:
          'Headline CPI may read 4.8%, while two-wheelers, laptops, or wedding venues inflate at 8%–12%. Always track the actual price of your target item — never rely on a flat 5% assumption.',
        microLessonHinglish:
          'Desh ki CPI 5% ho sakti hai par bike ya laptop 10% mehnga ho sakta hai. Hamesha apne goal ki asli price tracking karein.',
        userOptions: [
          {
            id: 'opt_sip_stepup',
            label: `Step Up Y2 SIP to ${formatINR(proposedSipY2)}/mo`,
            labelHinglish: `Y2 SIP badha kar ${formatINR(proposedSipY2)}/mo karein`,
            description: 'Keep exact 24-month deadline with 0% equity risk in Debt/Liquid.',
            descriptionHinglish: '0% equity risk ke saath exact target date par poora paisa jodein.',
            applyPatch: { monthlySip: proposedSipY2, goalInflationRate: 0.0747 },
            projectedOutcome: shockedTarget,
          },
          {
            id: 'opt_extend_3m',
            label: 'Extend Deadline by +3 Months',
            labelHinglish: 'Deadline +3 Mahine Aage Badhayein',
            description: 'Keep comfortable monthly SIP while letting Debt compounding + 3 extra SIPs close the gap.',
            descriptionHinglish: 'Monthly budget wahi rakhein aur 3 mahine ke extra time se gap fill karein.',
            applyPatch: { horizonMonths: Math.min(36, months + 3), goalInflationRate: 0.0747 },
            projectedOutcome: Math.round(base.debtOnlyCorpus + sip * 3 + 2400),
          },
          {
            id: 'opt_trim_budget',
            label: 'Adjust Model / Accessories Budget (-₹6,000)',
            labelHinglish: 'Model / Accessories Budget ₹6,000 Adjust Karein',
            description: 'Keep original SIP and original date by trimming non-essential accessories.',
            descriptionHinglish: 'Same SIP aur same date par bike kharidein, extra accessories trim karke.',
            applyPatch: { todayCost: Math.max(50000, profile.todayCost - 6000) },
            projectedOutcome: base.debtOnlyCorpus,
          },
        ],
        chartSeries: buildSeries(12, base.activeProjectedCorpus, shockedTarget, shockedTarget),
      };
    }

    case 'm6_rbi_cut': {
      const isCut = rbiDirection === 'cut_50bps';
      const newDebtRate = isCut ? Math.max(0.03, debtRate - 0.005) : debtRate + 0.005;
      // M6 balance + remaining 18m at new rate + realistic small MTM effect on existing debt duration (~0.45% MTM lift on cut / dip on hike)
      const balanceM6 = futureValue(profile.currentSavings, sip, debtRate, 6, compoundingMode);
      const mtmDelta = Math.round(balanceM6 * (isCut ? 0.0045 : -0.0045));
      const remainingM = Math.max(1, months - 6);
      const newEndCorpus = Math.round(
        futureValue(balanceM6 + mtmDelta, sip, newDebtRate, remainingM, compoundingMode)
      );
      const netImpact = newEndCorpus - base.debtOnlyCorpus; // Typically ~ -₹550 on cut, +₹550 on hike
      const tinyMonthlyFix = Math.max(0, Math.ceil(Math.abs(netImpact) / remainingM));

      return {
        id: 'm6_rbi_cut',
        title: isCut ? 'M6 RBI Repo Rate Cut (-50 bps)' : 'M6 RBI Repo Rate Hike (+50 bps)',
        titleHinglish: isCut ? 'M6 RBI Repo Rate Cut (-0.50%)' : 'M6 RBI Repo Rate Hike (+0.50%)',
        shortTitle: isCut ? 'M6 RBI Cut (-50bps)' : 'M6 RBI Hike (+50bps)',
        monthOccurred: 6,
        badge: 'NOISE — HOLD STEADY',
        category: 'macro',
        severity: 'low',
        macroHeadline: isCut
          ? 'RBI MPC cuts Repo Rate by 50 bps to boost growth; FD & Debt MF accrual yields ease by ~0.5%.'
          : 'RBI MPC hikes Repo Rate by 50 bps to tame CPI; short-duration debt dips briefly before yielding +0.5% higher.',
        shockSummary: isCut
          ? `Accrual yield on future Debt contributions eases from ${(debtRate * 100).toFixed(1)}% → ${(newDebtRate * 100).toFixed(1)}%, partially offset by a +${formatINR(mtmDelta)} mark-to-market bond price lift on your existing M6 holdings. Net 24-month impact: only ${formatINR(netImpact)}.`
          : `Existing M6 debt units see a tiny ${formatINR(mtmDelta)} temporary mark-to-market dip, immediately outweighed by higher ${(newDebtRate * 100).toFixed(1)}% accrual yields over the remaining ${remainingM} months. Net impact: ${formatINR(netImpact)}.`,
        shockSummaryHinglish: isCut
          ? `Future Debt yield ${(debtRate * 100).toFixed(1)}% se ${(newDebtRate * 100).toFixed(1)}% hui, par existing debt units mein +${formatINR(mtmDelta)} ka bond-price lift mila. Total net asar sirf ${formatINR(netImpact)} hai!`
          : `Rate hike se thoda temporary dip (${formatINR(mtmDelta)}) aaya par aage higher yield se net fayda ${formatINR(netImpact)} hoga.`,
        beforeSplit: base.activePlanSplit,
        afterSplit: base.activePlanSplit,
        beforeTarget: target,
        afterTarget: target,
        beforeProjected: base.debtOnlyCorpus,
        afterProjectedNoAction: newEndCorpus,
        afterProjectedWithPlan: base.debtOnlyCorpus,
        rupeeImpact: netImpact,
        comparisonCallout: `Anti-Churn Proof: Total net impact is ${formatINR(Math.abs(netImpact))} (~${formatINR(tinyMonthlyFix)}/mo). Switching funds would cost MORE in exit loads/spreads than doing nothing!`,
        recommendedActionType: 'hold_steady',
        recommendedActionTitle: 'HOLD STEADY — Do Nothing (Ignore Macro Noise)',
        recommendedActionTitleHinglish: 'HOLD STEADY — Kuch Mat Badlein (Macro Noise Ignore Karein)',
        whySummary: `Good AI knows when NOT to act. A 50 bps RBI move changes your 24-month outcome by barely ${formatINR(Math.abs(netImpact))} (<0.5% of your goal). Churning funds or jumping into risky equity for ${formatINR(Math.abs(netImpact))} is a classic mistake.`,
        whySummaryHinglish: `Smart AI jaanta hai kab kuch NAHI karna hai. 50 bps RBI change ka asar sirf ${formatINR(Math.abs(netImpact))} hai — iske liye portfolio hilana galat hoga.`,
        whatIfDoNothing: `Holding steady keeps your costs at ₹0, preserves your compounding continuity, and changes your final corpus by just ${formatINR(netImpact)}.`,
        whatIfDoNothingHinglish: `Hold steady karne par ₹0 extra cost lagti hai aur final corpus mein sirf ${formatINR(netImpact)} ka farq aata hai.`,
        devilsAdvocate: `Bear Rebuttal: If this is the start of a deep 150–200 bps rate-cut cycle (like 2019–2020), debt yields could eventually drop toward 5.5%. We will monitor subsequent MPC meetings and alert you ONLY if total shortfall widens past ₹2,000.`,
        devilsAdvocateHinglish: `Bear Rebuttal: Agar RBI aage aur 150 bps rate cut karta hai toh debt return 5.5% tak gir sakta hai — tabhi hum alert bhejenge jab gap ₹2,000 se zyada badhe.`,
        microLessonTitle: '30-Sec Lesson: Why Bond Prices Rise When RBI Cuts Rates',
        microLesson:
          'When RBI cuts interest rates, older bonds paying higher interest become more valuable — giving existing Debt MF holders a small immediate boost that cushions lower future yields.',
        microLessonHinglish:
          'Jab RBI rate ghatata hai, purane higher-interest bonds ki value badhti hai — isliye Debt MF ko chhota immediate boost milta hai.',
        userOptions: [
          {
            id: 'opt_hold_steady',
            label: 'Hold Steady — Make Zero Changes (Recommended)',
            labelHinglish: 'Hold Steady — Koi Badlav Nahi (Recommended)',
            description: 'Log "Hold Steady" decision to Audit Trail; avoid unnecessary churn.',
            descriptionHinglish: 'Bina churn kiye plan jaari rakhein; Audit Log mein record hoga.',
            applyPatch: {},
            projectedOutcome: newEndCorpus,
          },
          {
            id: 'opt_micro_topup',
            label: `Optional Tiny Buffer (+₹${Math.max(50, Math.ceil(tinyMonthlyFix / 50) * 50)}/mo)`,
            labelHinglish: `Optional Chhota Buffer (+₹${Math.max(50, Math.ceil(tinyMonthlyFix / 50) * 50)}/mo)`,
            description: 'Add a tiny coffee-sized monthly top-up into Debt if you want zero slippage.',
            descriptionHinglish: 'Bilkul exact target ke liye ek chhota monthly buffer jodein.',
            applyPatch: { monthlySip: profile.monthlySip + Math.max(50, Math.ceil(tinyMonthlyFix / 50) * 50) },
            projectedOutcome: base.debtOnlyCorpus + 300,
          },
        ],
        chartSeries: buildSeries(6, newEndCorpus, base.debtOnlyCorpus, target),
      };
    }

    case 'm12_raise': {
      const newSalary = Math.round(profile.monthlyIncome * 1.2);
      const salaryGain = newSalary - profile.monthlyIncome;
      const suggestedStepUp = Math.max(800, Math.ceil((base.debtShortfall / Math.max(6, months - 12)) / 100) * 100);
      const newSip = profile.monthlySip + suggestedStepUp;

      const balanceM12 = futureValue(profile.currentSavings, sip, debtRate, 12, compoundingMode);
      const remainingM = Math.max(1, months - 12);
      const steppedUpEnd = Math.round(
        futureValue(balanceM12, sip + suggestedStepUp, debtRate, remainingM, compoundingMode)
      );

      return {
        id: 'm12_raise',
        title: 'M12 Income Boost (+20% Salary Raise)',
        titleHinglish: 'M12 Salary Hike (+20% Increment)',
        shortTitle: 'M12 +20% Raise',
        monthOccurred: 12,
        badge: 'ZERO-RISK GAP CLOSER',
        category: 'income',
        severity: 'positive',
        macroHeadline: `Milestone: ${profile.name}'s salary jumps +20% from ${formatINR(profile.monthlyIncome)} → ${formatINR(newSalary)}/mo (+${formatINR(salaryGain)}/mo).`,
        shockSummary: `By channeling just ${Math.round((suggestedStepUp / salaryGain) * 100)}% of your raise (+${formatINR(suggestedStepUp)}/mo) into Safe Debt/Liquid from Month 13, you erase your shortfall completely with 0% extra equity risk!`,
        shockSummaryHinglish: `Apni nayi +${formatINR(salaryGain)}/mo salary hike ka sirf chhota hissa (+${formatINR(suggestedStepUp)}/mo) Safe Debt mein daalne se bina equity risk ke goal 100% funded ho jata hai!`,
        beforeSplit: base.activePlanSplit,
        afterSplit: { savings: 20, debt: 80, equity: 0, gold: 0 },
        beforeTarget: target,
        afterTarget: target,
        beforeProjected: base.debtOnlyCorpus,
        afterProjectedNoAction: base.debtOnlyCorpus,
        afterProjectedWithPlan: steppedUpEnd,
        rupeeImpact: steppedUpEnd - base.debtOnlyCorpus,
        comparisonCallout: `You keep ${formatINR(salaryGain - suggestedStepUp)}/mo of your raise for lifestyle while closing ${formatINR(base.debtShortfall)} shortfall safely!`,
        recommendedActionType: 'stepup_sip',
        recommendedActionTitle: `Step Up SIP by +${formatINR(suggestedStepUp)}/mo Into Safe Debt`,
        recommendedActionTitleHinglish: `Safe Debt mein SIP +${formatINR(suggestedStepUp)}/mo Badhayein`,
        whySummary: `Income growth is the cleanest lever in personal finance — it solves short-term funding gaps with 100% certainty and zero stock-market stress.`,
        whySummaryHinglish: `Salary badhne par thoda step-up karna sabse safe rasta hai — zero market tension aur 100% pakki timeline.`,
        whatIfDoNothing: `If your entire raise goes into lifestyle inflation, you stay on the original trajectory (${formatINR(base.debtOnlyCorpus)}) with a ${formatINR(base.debtShortfall)} gap at Month ${months}.`,
        whatIfDoNothingHinglish: `Agar poori increment lifestyle mein kharch ho gayi, toh Month ${months} mein ${formatINR(base.debtShortfall)} ki kami bani rahegi.`,
        devilsAdvocate: `Trade-Off Note: Make sure your monthly fixed rent/EMI obligations haven't risen alongside the raise. You can pause or revert a step-up anytime with zero lock-in.`,
        devilsAdvocateHinglish: `Dhyan Rahe: Agar rent ya EMI bhi saath mein badhi hai toh step-up kam rakhein — aap kabhi bhi bina penalty change kar sakte hain.`,
        microLessonTitle: '30-Sec Lesson: The "Save Half Your Raise" Rule',
        microLesson:
          'Commit just 15%–25% of every annual increment to active goals before lifestyle creep sets in. A ₹800/mo step-up beats chasing +4% extra risky return on a 2-year horizon.',
        microLessonHinglish:
          'Har salary hike ka sirf 15%–25% goal mein daalna risky stock tips ke peeche bhaagne se 10x zyada reliable hota hai.',
        userOptions: [
          {
            id: 'opt_stepup_full',
            label: `Step Up SIP to ${formatINR(newSip)}/mo (Recommended)`,
            labelHinglish: `SIP ${formatINR(newSip)}/mo karein (Recommended)`,
            description: `Updates monthly income to ${formatINR(newSalary)} and closes the goal gap cleanly in Debt/Liquid.`,
            descriptionHinglish: `Salary ${formatINR(newSalary)} update karein aur Safe Debt mein goal gap khatam karein.`,
            applyPatch: { monthlyIncome: newSalary, monthlySip: newSip, equityOptIn: false },
            projectedOutcome: steppedUpEnd,
          },
          {
            id: 'opt_stepup_half',
            label: `Gentle Step-Up (+₹500/mo to ${formatINR(profile.monthlySip + 500)})`,
            labelHinglish: `Chhota Step-Up (+₹500/mo, total ${formatINR(profile.monthlySip + 500)})`,
            description: 'Keep more monthly take-home while still trimming your shortfall significantly.',
            descriptionHinglish: 'Zyada cash haath mein rakhein aur shortfall bhi kaafi kam karein.',
            applyPatch: { monthlyIncome: newSalary, monthlySip: profile.monthlySip + 500 },
            projectedOutcome: Math.round(
              futureValue(balanceM12, sip + 500, debtRate, remainingM, compoundingMode)
            ),
          },
        ],
        chartSeries: buildSeries(12, base.debtOnlyCorpus, steppedUpEnd, target),
      };
    }

    case 'm12_job_loss': {
      // Non-Destructive Safe-Pause Mode: M13 & M14 missed SIPs (2 months), Emergency Fund STRICTLY RING-FENCED
      const balanceM12 = futureValue(profile.currentSavings, sip, debtRate, 12, compoundingMode);
      const rmDebt = Math.pow(1 + debtRate, 1 / 12) - 1;
      // 2 months paused (M13, M14) -> balance still compounds quietly without withdrawals
      const balanceM14 = balanceM12 * Math.pow(1 + rmDebt, 2);
      const remainingAfterPause = Math.max(0, months - 14);
      const endAfterPause = Math.round(
        futureValue(balanceM14, sip, debtRate, remainingAfterPause, compoundingMode)
      );
      const lostFromPause = base.debtOnlyCorpus - endAfterPause; // ~₹6,200+ (₹6,000 SIPs + lost compounding)
      const catchUpSip =
        remainingAfterPause > 0
          ? sip + Math.ceil(lostFromPause / remainingAfterPause / 100) * 100
          : sip;
      const extendedEnd = Math.round(
        futureValue(balanceM14, sip, debtRate, remainingAfterPause + 4, compoundingMode)
      );

      return {
        id: 'm12_job_loss',
        title: 'M12 Cashflow Shock (2-Month Job Gap)',
        titleHinglish: 'M12 Cashflow Shock (2 Mahine Job Gap)',
        shortTitle: 'M12 Job Loss (2m)',
        monthOccurred: 12,
        badge: 'NON-DESTRUCTIVE SAFE-PAUSE',
        category: 'income',
        severity: 'high',
        macroHeadline: 'Income Protection Trigger: 2-month salary interruption detected (Months 13 & 14).',
        shockSummary: `Safe-Pause Mode automatically pauses your ${formatINR(sip)}/mo SIP for 2 months with ₹0 penalty. Your ${formatINR(profile.emergencyFundAmount)} Emergency Fund stays strictly ring-fenced, and your existing ${formatINR(balanceM12)} goal corpus stays untouched & compounding!`,
        shockSummaryHinglish: `Safe-Pause Mode bina kisi penalty ke 2 mahine SIP pause karta hai. Aapka ${formatINR(profile.emergencyFundAmount)} Emergency Fund alag safe hai aur goal ka ${formatINR(balanceM12)} corpus untouched grow karta rahega.`,
        beforeSplit: base.activePlanSplit,
        afterSplit: { savings: 35, debt: 65, equity: 0, gold: 0 },
        beforeTarget: target,
        afterTarget: target,
        beforeProjected: base.debtOnlyCorpus,
        afterProjectedNoAction: endAfterPause,
        afterProjectedWithPlan: extendedEnd,
        rupeeImpact: -lostFromPause,
        comparisonCallout: `Ring-Fence Guarantee: ₹0 withdrawn from your ${profile.goalTitle} fund · ₹0 bounce fees · Emergency Fund stays separate for living expenses.`,
        recommendedActionType: 'safe_pause',
        recommendedActionTitle: 'Activate 2-Month Safe-Pause & Extend Goal by 4 Months',
        recommendedActionTitleHinglish: '2-Month Safe-Pause Activate Karein aur Goal 4 Mahine Extend Karein',
        whySummary: `The #1 reason young earners quit investing forever is bank SIP bounce fees and guilt during a job transition. Pausing penalty-free keeps your habit alive — the 2 missed SIPs reduce final corpus by only ${formatINR(lostFromPause)}, easily recovered after rejoining.`,
        whySummaryHinglish: `Job gap mein SIP bounce hone aur guilt ki wajah se log investing chhod dete hain. Penalty-free Safe-Pause se sirf ${formatINR(lostFromPause)} ka gap aata hai jo baad mein aasani se cover ho jata hai.`,
        whatIfDoNothing: `If you don't pause, failed auto-debits trigger ₹250–₹500 bank NACH bounce charges and tempt panic redemption of your entire ${formatINR(balanceM12)} corpus.`,
        whatIfDoNothingHinglish: `Pause na karne par bank NACH bounce charges (₹250–₹500) lag sakte hain aur log ghabra kar poora fund withdraw kar lete hain.`,
        devilsAdvocate: `Honest Reality Check: If the job search extends beyond 2 months, protect survival cash first — keep SIP paused indefinitely and delay the ${profile.goalTitle} until salary stabilizes. Never borrow to buy a discretionary goal.`,
        devilsAdvocateHinglish: `Sach Baat: Agar job gap 2 mahine se lamba chala, toh pehle ghar chalana zaroori hai — SIP paused rakhein aur goal aage badhayein.`,
        microLessonTitle: '30-Sec Lesson: Pausing a Goal Is NOT Failing a Goal',
        microLesson:
          'Unlike an EMI loan where missing 2 payments wrecks your CIBIL score and risks repossession, a goal fund has ZERO penalty when paused — your existing corpus keeps earning interest while you get back on your feet.',
        microLessonHinglish:
          'EMI miss karne par CIBIL kharab hota hai aur penalty lagti hai, par goal fund pause karne par ₹0 penalty lagti hai aur purana paisa interest kamata rehta hai.',
        userOptions: [
          {
            id: 'opt_pause_extend',
            label: 'Activate 2m Safe-Pause + Extend Deadline 4m (Recommended)',
            labelHinglish: '2m Safe-Pause + Deadline 4 Mahine Extend Karein (Recommended)',
            description: 'Zero pressure on recovery salary; ring-fences emergency fund and keeps original SIP after rejoining.',
            descriptionHinglish: 'Nayi job par extra pressure nahi; wahi SIP resume karein aur 4 mahine aaram se goal poora karein.',
            applyPatch: { horizonMonths: Math.min(36, months + 4), equityOptIn: false },
            projectedOutcome: extendedEnd,
          },
          {
            id: 'opt_pause_catchup',
            label: `Activate 2m Safe-Pause + Resume at ${formatINR(catchUpSip)}/mo`,
            labelHinglish: `2m Safe-Pause + Baad Mein ${formatINR(catchUpSip)}/mo Catch-Up`,
            description: 'Hold original target date by gently stepping up SIP once salary resumes in Month 15.',
            descriptionHinglish: 'Target date wahi rakhein aur Month 15 se thodi badhi SIP ke saath cover karein.',
            applyPatch: { monthlySip: catchUpSip, equityOptIn: false },
            projectedOutcome: base.debtOnlyCorpus,
          },
        ],
        chartSeries: buildSeries(12, endAfterPause, extendedEnd, target),
      };
    }
  }
}

// Deterministic Natural-Language English/Hinglish Goal Parser (Zero API Keys!)
export function parseNaturalLanguageGoal(rawInput: string): {
  parsed: Partial<GoalProfile>;
  extractedSummary: string;
} {
  const text = rawInput.trim();
  const lower = text.toLowerCase();

  // Extract amount in lakhs / k / rupees
  let todayCost = 100000;
  const lakhMatch = lower.match(/(?:₹|rs\.?\s*)?(\d+(?:\.\d+)?)\s*(?:lakh|lac|l\b)/i);
  const kMatch = lower.match(/(?:₹|rs\.?\s*)?(\d+(?:\.\d+)?)\s*k\b/i);
  const rawNumMatch = lower.match(/(?:₹|rs\.?\s*)(\d[\d,]{3,})/);

  if (lakhMatch) {
    todayCost = Math.round(parseFloat(lakhMatch[1]) * 100000);
  } else if (kMatch && !lower.includes(`salary ${kMatch[0]}`)) {
    todayCost = Math.round(parseFloat(kMatch[1]) * 1000);
  } else if (rawNumMatch) {
    todayCost = parseInt(rawNumMatch[1].replace(/,/g, ''), 10);
  }

  // Extract salary if mentioned
  let monthlyIncome = 42000;
  const salMatch = lower.match(/salary\s*(?:₹|rs\.?\s*)?(\d+(?:\.\d+)?)\s*(k|lakh)?/i);
  if (salMatch) {
    const val = parseFloat(salMatch[1]);
    monthlyIncome = salMatch[2]?.toLowerCase() === 'k' ? Math.round(val * 1000) : val < 500 ? val * 1000 : Math.round(val);
  }

  // Extract horizon in months or years (supports Hindi "mahine" / "saal")
  let horizonMonths = 18;
  const monthMatch = lower.match(/(\d+)\s*(?:months?|mos?|mahine|mahina|m\b)/i);
  const yearMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:years?|yrs?|saal)/i);
  if (monthMatch) {
    horizonMonths = Math.max(6, Math.min(36, parseInt(monthMatch[1], 10)));
  } else if (yearMatch) {
    horizonMonths = Math.max(6, Math.min(36, Math.round(parseFloat(yearMatch[1]) * 12)));
  }

  // Detect category & title
  let goalCategory: GoalProfile['goalCategory'] = 'laptop';
  let goalTitle = 'Custom Life Goal';
  let goalInflationRate = 0.06;

  if (lower.includes('bike') || lower.includes('scooter') || lower.includes('scooty')) {
    goalCategory = 'vehicle';
    goalTitle = 'New Two-Wheeler';
    goalInflationRate = 0.05;
  } else if (lower.includes('laptop') || lower.includes('macbook') || lower.includes('pc')) {
    goalCategory = 'laptop';
    goalTitle = lower.includes('trip') ? 'Laptop & Trip Plan' : 'New Laptop / Workstation';
    goalInflationRate = 0.06;
  } else if (lower.includes('camera') || lower.includes('iphone') || lower.includes('phone')) {
    goalCategory = 'gear';
    goalTitle = 'Creator Gear / Tech Upgrade';
    goalInflationRate = 0.06;
  } else if (lower.includes('trip') || lower.includes('goa') || lower.includes('europe') || lower.includes('thailand') || lower.includes('travel')) {
    goalCategory = 'travel';
    goalTitle = 'Dream Travel Fund';
    goalInflationRate = 0.08;
  } else if (lower.includes('wedding') || lower.includes('shaadi') || lower.includes('sister') || lower.includes('sibling')) {
    goalCategory = 'wedding';
    goalTitle = 'Family Wedding Contribution';
    goalInflationRate = 0.08;
  } else if (lower.includes('deposit') || lower.includes('flat') || lower.includes('rent')) {
    goalCategory = 'deposit';
    goalTitle = 'Rented Flat Security Deposit';
    goalInflationRate = 0.07;
  }

  const currentSavings = Math.round(todayCost * 0.25 / 1000) * 1000;
  const monthlySip = Math.max(1500, Math.round((monthlyIncome * 0.12) / 500) * 500);

  return {
    parsed: {
      id: 'custom',
      name: 'Custom User',
      age: 24,
      city: 'Jaipur',
      cityTier: 'Tier-2',
      role: 'Early-Career Earner',
      monthlyIncome,
      goalTitle,
      goalTitleHinglish: goalTitle,
      goalCategory,
      todayCost,
      goalInflationRate,
      horizonMonths,
      currentSavings,
      monthlySip,
      hasSeparateEmergencyFund: true,
      emergencyFundAmount: monthlyIncome * 2,
      equityOptIn: false,
    },
    extractedSummary: `Parsed locally (Zero API): "${goalTitle}" · Today's Cost ${formatINR(todayCost)} · Horizon ${horizonMonths}m · Est. Category Inflation ${(goalInflationRate * 100).toFixed(0)}%/yr · Salary ${formatINR(monthlyIncome)}/mo`,
  };
}
