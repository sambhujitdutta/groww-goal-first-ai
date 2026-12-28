import React, { useState } from 'react';
import {
  AlertTriangle,
  Languages,
  Settings2,
  Target,
  Layers,
  Microscope,
  Sparkles,
  ChevronDown,
  Check,
} from 'lucide-react';
import {
  CompoundingMode,
  FrictionMode,
  GoalProfile,
  LanguageMode,
  PersonaId,
} from '../engine/allocationEngine';
import { KillSwitchEvaluation } from '../engine/consensusEngine';
import { ActiveTab, LayerId, TAB_TO_LAYER } from '../types';

interface HeaderBarProps {
  profile: GoalProfile;
  activeTab: ActiveTab;
  language: LanguageMode;
  compoundingMode: CompoundingMode;
  frictionMode: FrictionMode;
  killSwitchEval: KillSwitchEvaluation;
  auditCount: number;
  onSelectPersona: (id: PersonaId) => void;
  onChangeTab: (tab: ActiveTab) => void;
  onToggleLanguage: () => void;
  onToggleCompounding: () => void;
  onToggleFriction: () => void;
  onOpenCustomGoal: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  profile,
  activeTab,
  language,
  compoundingMode,
  frictionMode,
  killSwitchEval,
  auditCount,
  onSelectPersona,
  onChangeTab,
  onToggleLanguage,
  onToggleCompounding,
  onToggleFriction,
  onOpenCustomGoal,
}) => {
  const activeLayer: LayerId = TAB_TO_LAYER[activeTab];
  const isHi = language === 'hinglish';
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleLayerSwitch = (layer: LayerId) => {
    if (layer === 'layer1') onChangeTab('goal_home');
    else if (layer === 'layer2') {
      if (activeLayer !== 'layer2') onChangeTab('allocation_engine');
    } else {
      if (activeLayer !== 'layer3') onChangeTab('market_lab');
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Clean Single Primary Navigation Row */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Left: Clean Groww Brand */}
          <button
            type="button"
            onClick={() => onChangeTab('goal_home')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-[#00B386] to-[#00D09C] text-white shadow-sm group-hover:scale-105 transition">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[15px] font-extrabold tracking-tight text-slate-900 leading-none">
                Groww <span className="text-[#00B386]">Goal AI</span>
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-slate-500">
                UDGAM &apos;27 PMx Prototype
              </div>
            </div>
          </button>

          {/* Center: Clean 3-Layer Navigation Pills */}
          <nav className="hidden md:flex items-center gap-1 rounded-full bg-slate-100/90 p-1">
            <button
              type="button"
              onClick={() => handleLayerSwitch('layer1')}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                activeLayer === 'layer1'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Target className="h-3.5 w-3.5 text-[#00B386]" />
              {isHi ? '1. Mera Goal' : '1. My Goal'}
            </button>

            <button
              type="button"
              onClick={() => handleLayerSwitch('layer2')}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                activeLayer === 'layer2'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="h-3.5 w-3.5 text-blue-600" />
              {isHi ? '2. Plan & Shocks' : '2. Plan & Shocks'}
            </button>

            <button
              type="button"
              onClick={() => handleLayerSwitch('layer3')}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                activeLayer === 'layer3'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Microscope className="h-3.5 w-3.5 text-[#00D09C]" />
              {isHi ? '3. Market & Stocks Lab' : '3. Market & Stocks Lab'}
            </button>
          </nav>

          {/* Right: Clean Persona Switcher + Language + Settings Popover */}
          <div className="flex items-center gap-2">
            {/* Simple Clear Persona Selector */}
            <div className="hidden sm:flex items-center rounded-full border border-slate-200 bg-slate-50 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => onSelectPersona('aarav')}
                className={`rounded-full px-3 py-1 font-semibold transition ${
                  profile.id === 'aarav'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Aarav · Bike
              </button>
              <button
                type="button"
                onClick={() => onSelectPersona('riya')}
                className={`rounded-full px-3 py-1 font-semibold transition ${
                  profile.id === 'riya'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Riya · Camera
              </button>
              <button
                type="button"
                onClick={onOpenCustomGoal}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold transition ${
                  profile.id === 'custom'
                    ? 'bg-[#00D09C] text-white'
                    : 'text-[#009973] hover:bg-emerald-50'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                Custom
              </button>
            </div>

            {/* Clean Language Toggle */}
            <button
              type="button"
              onClick={onToggleLanguage}
              className="flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-emerald-300 transition"
              title="Switch English / Hinglish"
            >
              <Languages className="h-3.5 w-3.5 text-[#00B386]" />
              <span>{language === 'en' ? 'EN' : 'हिं'}</span>
            </button>

            {/* Tucked Rubric & Math Settings Popover (Zero visual clutter!) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setSettingsOpen(!settingsOpen)}
                className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                  settingsOpen || frictionMode === 'real_world_friction'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
                }`}
                title="PMx Rubric & Tax/Compounding Settings"
              >
                <Settings2 className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">Settings</span>
                <ChevronDown className="h-3 w-3" />
              </button>

              {settingsOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setSettingsOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 z-50 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl space-y-3.5">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                      PMx Calculation Settings
                    </div>

                    {/* Mobile Persona Quick Switch */}
                    <div className="sm:hidden space-y-1.5 border-b border-slate-100 pb-3">
                      <div className="text-xs font-bold text-slate-700">Active Profile</div>
                      <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => { onSelectPersona('aarav'); setSettingsOpen(false); }}
                          className={`rounded-lg py-1.5 font-bold ${profile.id === 'aarav' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}
                        >
                          Aarav
                        </button>
                        <button
                          type="button"
                          onClick={() => { onSelectPersona('riya'); setSettingsOpen(false); }}
                          className={`rounded-lg py-1.5 font-bold ${profile.id === 'riya' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}
                        >
                          Riya
                        </button>
                        <button
                          type="button"
                          onClick={() => { onOpenCustomGoal(); setSettingsOpen(false); }}
                          className={`rounded-lg py-1.5 font-bold ${profile.id === 'custom' ? 'bg-[#00D09C] text-white' : 'bg-emerald-50 text-emerald-800'}`}
                        >
                          + Custom
                        </button>
                      </div>
                    </div>

                    {/* Tax & Friction Mode */}
                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-slate-800">Tax &amp; Expense Mode</div>
                      <button
                        type="button"
                        onClick={onToggleFriction}
                        className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs hover:bg-slate-100 transition"
                      >
                        <div>
                          <div className="font-bold text-slate-900">
                            {frictionMode === 'pmx_clean' ? 'PMx Clean Rubric (0% Tax)' : 'Income-Aware Friction'}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {frictionMode === 'pmx_clean'
                              ? 'Matches PDF benchmark numbers'
                              : 'Includes TER, Exit Loads & Tax Slab'}
                          </div>
                        </div>
                        <Check className="h-4 w-4 text-[#00B386]" />
                      </button>
                    </div>

                    {/* Compounding Mode */}
                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-slate-800">Compounding Convention</div>
                      <button
                        type="button"
                        onClick={onToggleCompounding}
                        className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs hover:bg-slate-100 transition"
                      >
                        <div>
                          <div className="font-bold text-slate-900">
                            {compoundingMode === 'monthly_effective'
                              ? 'Effective Monthly SIPs'
                              : 'Strict Annual (Once/Year)'}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {compoundingMode === 'monthly_effective'
                              ? 'Aarav Debt = ₹1,22,678'
                              : 'Aarav Debt = ₹1,20,316'}
                          </div>
                        </div>
                        <Check className="h-4 w-4 text-[#00B386]" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mobile 3-Layer Bar */}
        <div className="flex md:hidden items-center gap-1 pb-2.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => handleLayerSwitch('layer1')}
            className={`flex-1 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${
              activeLayer === 'layer1' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            1. My Goal
          </button>
          <button
            type="button"
            onClick={() => handleLayerSwitch('layer2')}
            className={`flex-1 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${
              activeLayer === 'layer2' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            2. Plan &amp; Shocks
          </button>
          <button
            type="button"
            onClick={() => handleLayerSwitch('layer3')}
            className={`flex-1 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${
              activeLayer === 'layer3' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            3. Market Lab
          </button>
        </div>
      </div>

      {/* Clean Underlined Sub-Tabs ONLY on Layer 2 & Layer 3 (Layer 1 stays ultra-clean!) */}
      {activeLayer !== 'layer1' && (
        <div className="border-t border-slate-100 bg-white">
          <div className="mx-auto flex max-w-6xl items-center gap-6 overflow-x-auto px-4 sm:px-6">
            {activeLayer === 'layer2' && (
              <>
                <UnderlineTab
                  active={activeTab === 'allocation_engine'}
                  onClick={() => onChangeTab('allocation_engine')}
                  label="Allocation & Glide Path"
                />
                <UnderlineTab
                  active={activeTab === 'scenario_sim'}
                  onClick={() => onChangeTab('scenario_sim')}
                  label="6 Shock Simulators"
                />
                <UnderlineTab
                  active={activeTab === 'stress_whatsapp'}
                  onClick={() => onChangeTab('stress_whatsapp')}
                  label="1Y Stress Test & WhatsApp Fact-Check"
                />
              </>
            )}

            {activeLayer === 'layer3' && (
              <>
                <UnderlineTab
                  active={activeTab === 'market_lab'}
                  onClick={() => onChangeTab('market_lab')}
                  label="Top NSE Stocks, Candlesticks & 5 Signal Checks"
                />
                <UnderlineTab
                  active={activeTab === 'smart_money'}
                  onClick={() => onChangeTab('smart_money')}
                  label="EOD FII/DII Smart Money & MCP Bridge"
                />
                <UnderlineTab
                  active={activeTab === 'news_governance'}
                  onClick={() => onChangeTab('news_governance')}
                  label={`News, Kill-Switch & Audit Log (${auditCount})`}
                />
              </>
            )}
          </div>
        </div>
      )}

      {/* Global AI Kill-Switch Banner (Only shown when tripped!) */}
      {killSwitchEval.fallbackActive && (
        <div className="bg-rose-600 px-4 py-2 text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-4 w-4 shrink-0 animate-pulse" />
              <span>
                {isHi ? killSwitchEval.bannerTitleHinglish : killSwitchEval.bannerTitle}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onChangeTab('news_governance')}
              className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold hover:bg-white/25 transition"
            >
              Manage Kill-Switches →
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

const UnderlineTab: React.FC<{
  active: boolean;
  onClick: () => void;
  label: string;
}> = ({ active, onClick, label }) => (
  <button
    type="button"
    onClick={onClick}
    className={`whitespace-nowrap border-b-2 py-2.5 text-xs font-bold transition ${
      active
        ? 'border-[#00D09C] text-slate-900'
        : 'border-transparent text-slate-500 hover:text-slate-900'
    }`}
  >
    {label}
  </button>
);
