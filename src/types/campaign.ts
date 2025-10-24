export interface Campaign {
  id: string;
  name: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  clientId: string;
  agencyId: string;
  createdAt: string;
  updatedAt: string;
  channels: MarketingChannel[];
  selectedICPs: string[];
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
  id: string;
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
  id: string;
  icpId: string;
  subject: string;
  content: string;
  status: 'draft' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export interface ScriptGenerationRequest {
  campaignId: string;
  icpId: string;
  clientId: string;
  campaignGoal: string;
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

export interface BatchScriptGenerationRequest {
  icpId: string;
  clientId: string;
  campaignGoal: string;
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

export interface BatchScriptGenerationResponse {
  scripts: ScriptGenerationResponse[];
  totalGenerated: number;
  generatedAt: string;
}

export interface CreateCampaignRequest {
  name: string;
  clientId: string;
  icpId: string;
  campaignGoal: string;
  startDate: string;
  endDate: string;
  status: string;
}

export interface UpdateCampaignRequest {
  name?: string;
  status?: string;
  selectedICPs?: string[];
  emailAccounts?: number[];
  clientId?: string;
  icpId?: string;
  campaignGoal?: string;
  startDate?: string;
  endDate?: string;
  channels?: string[];
}

export interface CampaignICPSelection {
  icpId: string;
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
  clientId: string;
  icpId: string;
  campaignGoal: string;
  startDate: string;
  endDate: string;
  channels: string[];
}
