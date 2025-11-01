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

export interface LeadDataObject {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  companyName: string;
  jobTitle: string;
  location: string;
  industry: string;
  clientId: string;
  agencyId: string;
  createdAt: string;
  updatedAt: string;
}

export type EmailScriptDataObject = EmailScript;

export type CampaignDataObject = Campaign;


export interface DataNeedStatement {
  id: string;
  campaignId: string;
  icpId: string;
  requiredCount: number;
  statement: string;  
  calculatedAt: string;  
  resourceConstraints: {
    budget: number;
    duration: number;  
    dailySendLimit: number;
    totalCampaignGoal: number;
  };
}


export interface SmartLeadLead {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  company_name: string;
  job_title: string;
  location: string;
  industry: string;
}

export interface SmartLeadSearchCriteria {
  jobTitle?: string;
  companyName?: string;
  location?: string;
  industry?: string;
  emailDomain?: string;
  seniority?: string;
}

export interface SmartLeadSearchResult {
  available: SmartLeadLead[];
  totalAvailable: number;
  matchesCriteria: boolean;
  searchCriteria: SmartLeadSearchCriteria;
}


export interface InternalLeadsSearchResult {
  totalAvailable: number;
  leads: LeadDataObject[];
  searchCriteria: {
    clientId: string;
    agencyId: string;
    keywords?: string[];
  };
}


export interface DataGapAnalysis {
  id: string; 
  campaignId: string;
  icpId: string;
  requiredCount: number;
  availableCount: number;  
  internalDbCount: number; 
  smartLeadCount: number;  
  alreadyAssignedCount: number;  
  gap: number; 
  gapPercentage: number;  
  needsAdditionalData: boolean;  
  dataNeedStatement: string;
  smartLeadSearchResult: SmartLeadSearchResult;
  internalLeadsSearchResult: InternalLeadsSearchResult;
  createdAt: string;  
  updatedAt: string;  
}


export interface DataRequirementsResponse {
  campaignId: string;
  campaignName: string;
  requirements: Array<{
    icpId: string;
    dataNeedStatement: string;
    requiredCount: number;
    availableFromInternal: number;
    availableFromSmartLead: number;
    alreadyAssigned: number;
    stillNeeded: number; 
    isFunded: boolean;  
  }>;
  summary: {
    totalRequired: number;
    totalAvailable: number; 
    totalNeeded: number;
    isFullyFunded: boolean;
  };
}

export interface CampaignReviewResponse {
  campaign: {
    id: string;
    name: string;
    status: 'draft' | 'active' | 'paused' | 'completed';
    goal: string;
    startDate: string; 
    endDate: string;  
    createdAt: string;
    updatedAt: string;
  };
  icp: {
    id: string;
    description: string;
    adjustedDescription: string | null;
    status: string;
    version: number;
  } | null;
  client: {
    id: string;
    company: string;
    industry: string | null;
    primaryOffer: string | null;
    targetMarket: string | null;
  } | null;
  dataNeeds: {
    statement: string;
    requiredCount: number;
    resourceConstraints: {
      budget: number;
      duration: number;
      dailySendLimit: number;
      totalCampaignGoal: number;
    };
  } | null;
  dataAvailability: {
    totalRequired: number;
    availableFromInternal: number;
    availableFromSmartLead: number;
    alreadyAssigned: number;
    stillNeeded: number;
    isFullyFunded: boolean;
  } | null;
  emailScripts: {
    total: number;
    scripts: EmailScriptDataObject[];
  };
  leads: {
    assigned: number;
  };
  canLaunch: boolean;  
}


export interface LaunchCampaignResponse {
  campaign: CampaignDataObject;  
  message: string; 
}
