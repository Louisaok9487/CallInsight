export enum SentimentType {
  POSITIVE = 'Positive',
  NEUTRAL = 'Neutral',
  NEGATIVE = 'Negative',
}

export enum ResolutionStatus {
  RESOLVED = 'Resolved',
  UNRESOLVED = 'Unresolved',
  FOLLOW_UP_REQUIRED = 'Follow-up Required',
}

export enum ChurnRisk {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

export interface AgentPerformance {
  empathyScore: number; // 1-10
  clarityScore: number; // 1-10
  scriptAdherence: boolean;
  coachingTips: string[];
}

export interface TranscriptEntry {
  speaker: 'Agent' | 'Customer' | 'Unknown';
  text: string;
}

export interface ComplianceCheck {
  recordingConsent: boolean; // Did they say "this call is recorded"?
  authentication: boolean; // Did they verify identity?
  profanity: boolean; // Was bad language used?
  threats: boolean; // Were legal threats or escalation threats made?
}

export interface CallAnalysis {
  id: string;
  fileName: string;
  customerName: string;
  agentName: string; // Inferred or generic "Agent"
  callPurpose: string;
  keyTopics: string[];
  actionItems: string[];
  sentiment: SentimentType;
  satisfactionScore: number; // 1-10
  summary: string;
  timestamp: number;
  
  // Business Intelligence Fields
  resolutionStatus: ResolutionStatus;
  churnRisk: ChurnRisk;
  churnReasoning: string;
  tags: string[];
  agentPerformance: AgentPerformance;

  // New Deep Dive Fields
  transcript: TranscriptEntry[];
  compliance: ComplianceCheck;
}

export interface DashboardStats {
  totalCalls: number;
  averageSatisfaction: number;
  sentimentBreakdown: {
    positive: number;
    neutral: number;
    negative: number;
  };
}
