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

export interface WarmupDetails {
  status: string;
  replyRate: number;
  totalSentCount: number;
  totalSpamCount: number;
  isWarmupBlocked: boolean;
  maxEmailPerDay: number;
  warmupReputation: string;
}

export interface EmailAccount {
  id: string;
  email: string;
  fromName?: string;
  status: 'available' | 'in_use' | 'suspended';
  dailyLimit: number;
  currentUsage: number;
  provider: string;
  type?: 'SMTP' | 'IMAP' | 'OTHER';
  isSmtpSuccess?: boolean;
  isImapSuccess?: boolean;
  smtpHost?: string;
  smtpPort?: number;
  createdAt?: string;
  updatedAt?: string;
  warmupDetails?: WarmupDetails;
  smartLeadId?: string;
  isSelected?: boolean;
}

export interface EmailAccountSelection {
  selectedAccounts: EmailAccount[];
  totalDailyVolume: number;
  emailsPerICP: number;
  icpCount: number;
}

export interface PaginatedEmailAccountsResponse {
  accounts: EmailAccount[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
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
  name: string;
  company: string;
  phone: string;
  createdAt: string;
  updatedAt: string;
  agencyId: string;
  clientId: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  title?: string;
  headline?: string;
  seniority?: string;
  emailStatus?: string;
  linkedinLink?: string;
  isLikelyToEngage?: string;
  leadCity?: string;
  leadState?: string;
  leadCountry?: string;
  industry?: string;
  employeeCount?: string;
  departments?: string;
  subdepartments?: string;
  functions?: string;
  cleanedCompanyName?: string;
  companyWebsiteFull?: string;
  companyWebsiteShort?: string;
  companyBlogLink?: string;
  companyTwitterLink?: string;
  companyFacebookLink?: string;
  companyLinkedinLink?: string;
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

export interface CampaignEmailAccount {
  id: string;
  campaign_id: string;
  email_account_id: number;
  email: string | null;
  from_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface AssignEmailAccountsRequest {
  campaignId: string;
  emailAccounts: Array<{
    emailAccountId: number;
    fromName?: string;
    email?: string;
  }>;
}

export interface AssignEmailAccountsResponse {
  accounts: CampaignEmailAccount[];
  count: number;
}

export interface LeadUploadResponse {
  message: string;
  summary: {
    imported: number;
    duplicates: number;
    invalid: number;
    total: number;
  };
  leads: LeadDataObject[];
}

export interface LeadUploadFromS3Request {
  bucket: string;
  key: string;
  clientId: string;
  agencyId: string;
  skipHeader?: boolean;
}

export interface LeadUploadStatus {
  uploadId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  totalRows: number;
  processed: number;
  imported: number;
  skipped: number;
  duplicates: number;
  errors: string[];
  startedAt: string;
  completedAt?: string;
}

// Campaign Statistics & Analytics Types
export interface CampaignStatisticsData {
  lead_name: string;
  lead_email: string;
  lead_category: string | null;
  sequence_number: number;
  email_campaign_seq_id: number;
  seq_variant_id: number;
  email_subject: string;
  email_message: string;
  sent_time: string;
  open_time: string | null;
  click_time: string | null;
  reply_time: string | null;
  open_count: number;
  click_count: number;
  is_unsubscribed: boolean;
  is_bounced: boolean;
}

export interface CampaignStatistics {
  total_stats: string;
  data: CampaignStatisticsData[];
  offset: number;
  limit: number;
}

export interface CampaignAnalyticsTag {
  id: number;
  name: string;
  color: string;
}

export interface CampaignLeadStats {
  total: number;
  blocked: number;
  stopped: number;
  completed: number;
  inprogress: number;
  notStarted: number;
}

export interface CampaignAnalytics {
  id: number;
  user_id: number;
  created_at: string;
  status: string;
  name: string;
  sent_count: string;
  open_count: string;
  click_count: string;
  reply_count: string;
  block_count: string;
  total_count: string;
  drafted_count: string;
  bounce_count: string;
  unsubscribed_count: string;
  sequence_count: string;
  tags: CampaignAnalyticsTag[];
  unique_open_count: string;
  unique_click_count: string;
  unique_sent_count: string;
  client_id: number | null;
  client_name: string | null;
  client_email: string | null;
  parent_campaign_id: number | null;
  campaign_lead_stats: CampaignLeadStats;
}

export interface CampaignAnalyticsByDate {
  id: number;
  user_id: number;
  created_at: string;
  status: string;
  name: string;
  start_date: string;
  end_date: string;
  sent_count: string;
  open_count: string;
  click_count: string;
  reply_count: string;
  block_count: string;
  total_count: string;
  drafted_count: string;
  bounce_count: string;
  unsubscribed_count: string;
}

export interface CampaignStatisticsOptions {
  offset?: number;
  limit?: number;
  email_sequence_number?: number;
  email_status?: 'opened' | 'clicked' | 'replied' | 'unsubscribed' | 'bounced';
}