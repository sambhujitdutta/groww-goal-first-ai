import React, { useMemo, useState } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import {
  CompoundingMode,
  FrictionMode,
  GoalProfile,
  LanguageMode,
  MODEL_VERSION,
  PRESET_PERSONAS,
  PersonaId,
  RULESET_VERSION,
  ScenarioUserOption,
  evaluateGoalFeasibility,
  formatINR,
} from './engine/allocationEngine';
import {
  KillSwitchState,
  WhatsAppCheckResult,
  evaluateKillSwitches,
} from './engine/consensusEngine';
import { DATA_SNAPSHOT_TIMESTAMP } from './data/nseSandboxData';
import { ActiveTab, AuditLogEntry, ConsentProposal } from './types';
import { HeaderBar } from './components/HeaderBar';
import { Layer1GoalHome } from './components/Layer1GoalHome';
import { Layer2AllocationEngine } from './components/Layer2AllocationEngine';
import { Layer2ScenarioSimulator } from './components/Layer2ScenarioSimulator';
import { Layer2StressAndWhatsApp } from './components/Layer2StressAndWhatsApp';
import { Layer3MarketLab } from './components/Layer3MarketLab';
import { Layer3SmartMoneyBoard } from './components/Layer3SmartMoneyBoard';
import { Layer3NewsAndGovernance } from './components/Layer3NewsAndGovernance';
import { ConsentApprovalModal } from './components/ConsentApprovalModal';

function nowStamp(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }) + ' IST';
}

export function App() {
  const [profile, setProfile] = useState<GoalProfile>({ ...PRESET_PERSONAS.aarav });
  const [activeTab, setActiveTab] = useState<ActiveTab>('goal_home');
  const [language, setLanguage] = useState<LanguageMode>('en');
  const [compoundingMode, setCompoundingMode] = useState<CompoundingMode>('monthly_effective');
  const [frictionMode, setFrictionMode] = useState<FrictionMode>('pmx_clean');
  const [showCustomGoalBar, setShowCustomGoalBar] = useState(false);

  const [killSwitches, setKillSwitches] = useState<KillSwitchState>({
    staleData: false,
    sourceConflict: false,
    lowConfidence: false,
    backtestDrift: false,
  });

  const [activeProposal, setActiveProposal] = useState<ConsentProposal | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([
    {
      id: 'init_aarav',
      timestamp: '22:00:00 IST',
      personaName: 'Aarav (Indore, 23)',
      trigger: 'Goal Feasibility Gate Initialization',
      decision: 'BASELINE_INIT',
      rulesetVersion: RULESET_VERSION,
      modelVersion: MODEL_VERSION,
      dataTimestamp: DATA_SNAPSHOT_TIMESTAMP,
      explanationShown:
        'Classified Bike Goal (₹1,32,300 in 24m) as UNDERFUNDED at ₹3,000/mo in 7% Debt (₹1,22,678; ₹9,622 short). Presented 3-Lever Solver before allocation.',
      beforeSummary: '₹40,000 saved + ₹3,000/mo',
      afterSummary: '85% Debt / 15% Liquid · 0% Equity',
      userAcknowledgement: 'Baseline simulation initialized · No funds moved',
    },
  ]);

  const feasibility = useMemo(
    () => evaluateGoalFeasibility(profile, compoundingMode, frictionMode),
    [profile, compoundingMode, frictionMode]
  );

  const killSwitchEval = useMemo(
    () => evaluateKillSwitches(killSwitches),
    [killSwitches]
  );

  const flashToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((curr) => (curr === msg ? null : curr)), 4500);
  };

  const appendAudit = (entry: Omit<AuditLogEntry, 'id' | 'timestamp' | 'rulesetVersion' | 'modelVersion' | 'dataTimestamp'>) => {
    setAuditLogs((prev) => [
      {
        ...entry,
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        timestamp: nowStamp(),
        rulesetVersion: RULESET_VERSION,
        modelVersion: MODEL_VERSION,
        dataTimestamp: DATA_SNAPSHOT_TIMESTAMP,
      },
      ...prev,
    ]);
  };

  const handleSelectPersona = (id: PersonaId) => {
    if (id === 'aarav') {
      setProfile({ ...PRESET_PERSONAS.aarav });
      setShowCustomGoalBar(false);
    } else if (id === 'riya') {
      setProfile({ ...PRESET_PERSONAS.riya });
      setShowCustomGoalBar(false);
    }
  };

  const handleOpenCustomGoal = () => {
    setShowCustomGoalBar(true);
    setActiveTab('goal_home');
  };

  const handleUpdateProfile = (patch: Partial<GoalProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const handleResetPersona = () => {
    if (profile.id === 'riya') setProfile({ ...PRESET_PERSONAS.riya });
    else setProfile({ ...PRESET_PERSONAS.aarav });
    flashToast('Reset persona back to exact PMx benchmark defaults.');
  };

  const handleToggleKillSwitch = (key: keyof KillSwitchState) => {
    setKillSwitches((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleResetKillSwitches = () => {
    setKillSwitches({
      staleData: false,
      sourceConflict: false,
      lowConfidence: false,
      backtestDrift: false,
    });
    flashToast('All 5 AI Safety & Kill-Switches restored to nominal.');
  };

  const handleApproveProposal = (option: ScenarioUserOption) => {
    if (!activeProposal) return;
    const beforeDesc = `SIP ${formatINR(profile.monthlySip)}/mo · ${profile.horizonMonths}m · Eq ${feasibility.activePlanSplit.equity}%`;
    const nextProfile = { ...profile, ...option.applyPatch };
    setProfile(nextProfile);
    const afterDesc = `SIP ${formatINR(nextProfile.monthlySip)}/mo · ${nextProfile.horizonMonths}m · Eq ${nextProfile.equityOptIn ? 'Capped' : '0%'}`;

    appendAudit({
      personaName: `${profile.name} (${profile.city})`,
      trigger: `${activeProposal.sourceTab} — ${activeProposal.title}`,
      decision: 'APPROVED',
      explanationShown: activeProposal.whySummary,
      beforeSummary: beforeDesc,
      afterSummary: afterDesc,
      userAcknowledgement: `Explicit user consent approved: "${option.label}"`,
    });

    setActiveProposal(null);
    flashToast(`Approved & logged to SEBI Reg 16C Audit Ledger: ${option.label}`);
  };

  const handleHoldSteady = () => {
    if (!activeProposal) return;
    appendAudit({
      personaName: `${profile.name} (${profile.city})`,
      trigger: `${activeProposal.sourceTab} — ${activeProposal.title}`,
      decision: 'HOLD_STEADY',
      explanationShown: activeProposal.whatIfDoNothing,
      beforeSummary: `SIP ${formatINR(profile.monthlySip)}/mo · ${profile.horizonMonths}m`,
      afterSummary: 'Unchanged (Hold Steady)',
      userAcknowledgement: 'User explicitly chose "Hold Steady — Do Nothing". Zero portfolio churn.',
    });
    setActiveProposal(null);
    flashToast('Decision logged: Hold Steady (Do Nothing) — zero changes applied.');
  };

  const handleAdjustManually = () => {
    if (!activeProposal) return;
    appendAudit({
      personaName: `${profile.name} (${profile.city})`,
      trigger: `${activeProposal.sourceTab} — ${activeProposal.title}`,
      decision: 'MANUAL_ADJUST',
      explanationShown: activeProposal.whySummary,
      beforeSummary: `SIP ${formatINR(profile.monthlySip)}/mo · ${profile.horizonMonths}m`,
      afterSummary: 'Redirected to Layer 1 Sliders',
      userAcknowledgement: 'User elected to adjust levers manually on Layer 1.',
    });
    setActiveProposal(null);
    setActiveTab('goal_home');
    flashToast('Switched to Layer 1 — adjust your 3-Lever Sliders manually.');
  };

  const handleLogWhatsAppRefusal = (tip: string, res: WhatsAppCheckResult) => {
    appendAudit({
      personaName: `${profile.name} (${profile.city})`,
      trigger: 'Layer 2 · WhatsApp Tip Reality Check',
      decision: 'AI_REFUSAL',
      explanationShown: res.headline,
      beforeSummary: `Tip: "${tip.slice(0, 48)}..."`,
      afterSummary: 'Blocked by SEBI Reg 16C Guardrail',
      userAcknowledgement: res.sebiRefusalStatement,
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F9FB] text-slate-900 flex flex-col">
      <HeaderBar
        profile={profile}
        activeTab={activeTab}
        language={language}
        compoundingMode={compoundingMode}
        frictionMode={frictionMode}
        killSwitchEval={killSwitchEval}
        auditCount={auditLogs.length}
        onSelectPersona={handleSelectPersona}
        onChangeTab={setActiveTab}
        onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'hinglish' : 'en'))}
        onToggleCompounding={() =>
          setCompoundingMode((m) =>
            m === 'monthly_effective' ? 'strict_annual' : 'monthly_effective'
          )
        }
        onToggleFriction={() =>
          setFrictionMode((m) =>
            m === 'pmx_clean' ? 'real_world_friction' : 'pmx_clean'
          )
        }
        onOpenCustomGoal={handleOpenCustomGoal}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex max-w-md items-center gap-2.5 rounded-xl border border-emerald-300 bg-slate-900 px-4 py-3 text-xs font-bold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00D09C]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {activeTab === 'goal_home' && (
          <Layer1GoalHome
            profile={profile}
            feasibility={feasibility}
            language={language}
            compoundingMode={compoundingMode}
            frictionMode={frictionMode}
            showCustomGoalBar={showCustomGoalBar}
            onUpdateProfile={handleUpdateProfile}
            onNavigateTab={setActiveTab}
            onRequestConsent={setActiveProposal}
            onResetPersona={handleResetPersona}
          />
        )}

        {activeTab === 'allocation_engine' && (
          <Layer2AllocationEngine
            profile={profile}
            feasibility={feasibility}
            language={language}
            onUpdateProfile={handleUpdateProfile}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'scenario_sim' && (
          <Layer2ScenarioSimulator
            profile={profile}
            language={language}
            compoundingMode={compoundingMode}
            frictionMode={frictionMode}
            killSwitchEval={killSwitchEval}
            onRequestConsent={setActiveProposal}
          />
        )}

        {activeTab === 'stress_whatsapp' && (
          <Layer2StressAndWhatsApp
            profile={profile}
            feasibility={feasibility}
            language={language}
            onLogWhatsAppRefusal={handleLogWhatsAppRefusal}
          />
        )}

        {activeTab === 'market_lab' && (
          <Layer3MarketLab
            profile={profile}
            feasibility={feasibility}
            language={language}
            killSwitchEval={killSwitchEval}
          />
        )}

        {activeTab === 'smart_money' && (
          <Layer3SmartMoneyBoard
            profile={profile}
            feasibility={feasibility}
            language={language}
          />
        )}

        {activeTab === 'news_governance' && (
          <Layer3NewsAndGovernance
            profile={profile}
            feasibility={feasibility}
            language={language}
            killSwitches={killSwitches}
            killSwitchEval={killSwitchEval}
            auditLogs={auditLogs}
            onToggleKillSwitch={handleToggleKillSwitch}
            onResetKillSwitches={handleResetKillSwitches}
          />
        )}
      </main>

      {/* Subtle Compliance Footer */}
      <footer className="border-t border-slate-200 bg-white py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 text-[11px] text-slate-500 sm:px-6">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#00B386]" />
            <span>
              <strong>Groww Goal-First AI Prototype</strong> (UDGAM &apos;27 PMx Round 1) · All figures &amp; scenarios are illustrative for this competition exercise — not forecasts, guarantees, or SEBI investment advice.
            </span>
          </div>
          <div className="font-mono text-[10px] text-slate-400">
            Zero-Login · Zero-API-Key · {RULESET_VERSION}
          </div>
        </div>
      </footer>

      {/* Mandatory Human-in-the-Loop Consent Approval Modal */}
      {activeProposal && (
        <ConsentApprovalModal
          proposal={activeProposal}
          language={language}
          killSwitchEval={killSwitchEval}
          onApprove={handleApproveProposal}
          onAdjustManually={handleAdjustManually}
          onHoldSteady={handleHoldSteady}
          onClose={() => setActiveProposal(null)}
        />
      )}
    </div>
  );
}

export default App;
