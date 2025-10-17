export interface Campaign {
  id: number;
  name: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  clientId: number;
  agencyId: number;
  createdAt: string;
  updatedAt: string;
  channels: MarketingChannel[];
  selectedICPs: number[];
  emailAccounts: EmailAccount[];
  scripts: EmailScript[];
}

export interface MarketingChannel {
  id: string;
  name: string;
  type: 'email' | 'ai_voice' | 'form_submission';
  enabled: boolean;
  description: string;
}

export interface EmailAccount {
  id: number;
  email: string;
  status: 'available' | 'in_use' | 'suspended';
  dailyLimit: number;
  currentUsage: number;
  provider: string;
  smartLeadId?: string;
  isSelected?: boolean;
}

export interface EmailAccountSelection {
  selectedAccounts: EmailAccount[];
  totalDailyVolume: number;
  emailsPerICP: number;
  icpCount: number;
}

export interface EmailScript {
  id: number;
  icpId: number;
  subject: string;
  content: string;
  status: 'draft' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export interface ScriptGenerationRequest {
  campaignId: number;
  icpId: number;
  clientId: number;
  campaignGoal: string;
  // Enhanced context for better AI generation
  clientContext: {
    company: string;
    industry: string;
    primaryOffer: string;
    targetMarket: string;
    website: string;
    additionalContext?: string;
  };
  icpContext: {
    description: string;
    adjustedDescription?: string;
    status: string;
    version: number;
  };
  emailAccounts: {
    selectedAccounts: EmailAccount[];
    totalDailyVolume: number;
    emailsPerICP: number;
  };
  campaignContext: {
    name: string;
    startDate: string;
    endDate: string;
    channels: string[];
  };
}

export interface ScriptGenerationResponse {
  script: EmailScript;
  generatedAt: string;
  confidence: number;
  suggestions: string[];
}

export interface CreateCampaignRequest {
  name: string;
  clientId: number;
  icpId: number;
  campaignGoal: string;
  startDate: string;
  endDate: string;
  status: string;
  agencyId: number;
}

export interface UpdateCampaignRequest {
  name?: string;
  status?: string;
  selectedICPs?: number[];
  emailAccounts?: number[];
}

export interface CampaignICPSelection {
  icpId: number;
  icpTitle: string;
  industry: string;
  description: string;
  selected: boolean;
}

export interface CampaignCreationStep {
  step: number;
  title: string;
  completed: boolean;
  current: boolean;
}

export interface CampaignData {
  name: string;
  clientId: number;
  icpId: number;
  campaignGoal: string;
  startDate: string;
  endDate: string;
  channels: string[];
}
