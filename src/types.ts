import { AssetSplit, GoalProfile, ScenarioUserOption } from './engine/allocationEngine';

export type LayerId = 'layer1' | 'layer2' | 'layer3';

export type ActiveTab =
  | 'goal_home'        // Layer 1 - Tab 1
  | 'allocation_engine' // Layer 2 - Tab 2
  | 'scenario_sim'     // Layer 2 - Tab 3
  | 'stress_whatsapp'  // Layer 2 - Tab 4
  | 'market_lab'       // Layer 3 - Tab 5
  | 'smart_money'      // Layer 3 - Tab 6
  | 'news_governance'; // Layer 3 - Tab 7

export interface ConsentProposal {
  id: string;
  sourceTab: string;
  title: string;
  titleHinglish: string;
  badge: string;
  beforeSplit: AssetSplit;
  afterSplit: AssetSplit;
  beforeProjected: number;
  afterProjected: number;
  targetCost: number;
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
  options: ScenarioUserOption[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  personaName: string;
  trigger: string;
  decision: 'APPROVED' | 'HOLD_STEADY' | 'MANUAL_ADJUST' | 'BASELINE_INIT' | 'AI_REFUSAL';
  rulesetVersion: string;
  modelVersion: string;
  dataTimestamp: string;
  explanationShown: string;
  beforeSummary: string;
  afterSummary: string;
  userAcknowledgement: string;
}

export const TAB_TO_LAYER: Record<ActiveTab, LayerId> = {
  goal_home: 'layer1',
  allocation_engine: 'layer2',
  scenario_sim: 'layer2',
  stress_whatsapp: 'layer2',
  market_lab: 'layer3',
  smart_money: 'layer3',
  news_governance: 'layer3',
};
