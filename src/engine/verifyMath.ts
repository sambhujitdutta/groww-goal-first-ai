import {
  PRESET_PERSONAS,
  evaluateGoalFeasibility,
  evaluateScenario,
} from './allocationEngine';
import {
  analyzeWhatsAppTip,
  evaluateKillSwitches,
  evaluateMarketSignalChecks,
} from './consensusEngine';

function assertEq(label: string, actual: number, expected: number) {
  if (actual !== expected) {
    throw new Error(`FAIL [${label}]: expected ${expected}, got ${actual}`);
  }
  console.log(`PASS [${label}]: ${actual}`);
}

const aarav = PRESET_PERSONAS.aarav;

// 1. Monthly Effective Compounding (PMx Clean)
const mEff = evaluateGoalFeasibility(aarav, 'monthly_effective', 'pmx_clean');
assertEq('Aarav Target Cost (5% x 2y)', mEff.targetCost, 132300);
assertEq('Aarav Total Principal', mEff.totalPrincipal, 112000);
assertEq('Aarav 3% Savings (Monthly Eff)', mEff.savingsOnlyCorpus, 116515);
assertEq('Aarav 3% Savings Shortfall', mEff.savingsShortfall, 15785);
assertEq('Aarav 7% Debt (Monthly Eff)', mEff.debtOnlyCorpus, 122678);
assertEq('Aarav 7% Debt Shortfall', mEff.debtShortfall, 9622);
assertEq('Aarav Debt Required SIP (Monthly Eff)', mEff.debtRequiredSip, 3376);
if (mEff.status !== 'UNDERFUNDED') throw new Error(`Expected UNDERFUNDED, got ${mEff.status}`);
console.log(`PASS [Aarav Status]: ${mEff.status} (Required Annual Return: ${(mEff.requiredAnnualReturnAtCurrentSip * 100).toFixed(2)}%)`);

// 2. Strict Annual Compounding (PMx Literal Note)
const sAnn = evaluateGoalFeasibility(aarav, 'strict_annual', 'pmx_clean');
assertEq('Aarav 3% Savings (Strict Annual)', sAnn.savingsOnlyCorpus, 115516);
assertEq('Aarav 3% Savings Shortfall (Strict Annual)', sAnn.savingsShortfall, 16784);
assertEq('Aarav 7% Debt (Strict Annual)', sAnn.debtOnlyCorpus, 120316);
assertEq('Aarav 7% Debt Shortfall (Strict Annual)', sAnn.debtShortfall, 11984);

// 3. Y1 Bike Inflation Shock (10% in Y1, 5% in Y2)
const infl = evaluateScenario('y1_inflation', aarav, 'monthly_effective', 'pmx_clean');
assertEq('Aarav Y1 10% Bike Inflation Target', infl.afterTarget, 138600);
assertEq('Aarav Y1 Inflation Increase', infl.afterTarget - infl.beforeTarget, 6300);

// 4. Income-Aware Friction Check (Aarav ₹4.2L/yr = 0% slab tax!)
const fricAarav = evaluateGoalFeasibility(aarav, 'monthly_effective', 'real_world_friction');
assertEq('Aarav Income-Aware Debt Slab Tax %', fricAarav.friction.debtTaxPct, 0);
const highEarner = { ...aarav, monthlyIncome: 150000 }; // ₹18L/yr -> 20% slab
const fricHigh = evaluateGoalFeasibility(highEarner, 'monthly_effective', 'real_world_friction');
assertEq('High Earner (₹18L/yr) Debt Slab Tax %', fricHigh.friction.debtTaxPct, 20);

// 5. WhatsApp Tip Refusal Check
const refusal = analyzeWhatsAppTip('Bro put ₹40k in Small-Cap Fund 30% guaranteed in 1 year!', aarav, mEff);
if (refusal.verdict !== 'REFUSED — HIGH RISK') throw new Error(`Expected refusal, got ${refusal.verdict}`);
console.log(`PASS [WhatsApp Small-Cap Refusal]: ${refusal.verdict}`);

// 6. Kill-Switch Fallback Check
const ks = evaluateKillSwitches({ staleData: true, sourceConflict: false, lowConfidence: false, backtestDrift: false });
if (!ks.fallbackActive) throw new Error('Expected Kill-Switch fallback active!');
const consensus = evaluateMarketSignalChecks('NIFTY50', '10Y', aarav, mEff, ks);
console.log(`PASS [Kill-Switch + Consensus]: Fallback=${ks.fallbackActive}, Sentiment=${consensus.sentiment.score}/100 (${consensus.sentiment.band})`);

console.log('\nALL BENCHMARK MATH & GUARDRAIL ASSERTIONS PASSED 100%!');
