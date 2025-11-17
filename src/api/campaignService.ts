import axios from 'axios';
import type { 
  Campaign, 
  CreateCampaignRequest, 
  UpdateCampaignRequest, 
  CampaignICPSelection, 
  EmailAccount, 
  ScriptGenerationRequest, 
  ScriptGenerationResponse, 
  EmailAccountSelection, 
  BatchScriptGenerationRequest, 
  BatchScriptGenerationResponse,
  DataNeedStatement,
  DataGapAnalysis,
  DataRequirementsResponse,
  CampaignReviewResponse,
  LaunchCampaignResponse,
  SmartLeadSearchCriteria,
  SmartLeadSearchResult,
  PaginatedEmailAccountsResponse,
  CampaignEmailAccount,
  AssignEmailAccountsRequest,
  AssignEmailAccountsResponse,
  CampaignStatistics,
  CampaignStatisticsOptions,
  CampaignAnalytics,
  CampaignAnalyticsByDate
} from '../types/campaign';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const campaignApi = axios.create({
  baseURL: `${API_BASE_URL}/campaigns`,
  headers: {
    'Content-Type': 'application/json',
  },
});

campaignApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const smartLeadApi = axios.create({
  baseURL: `${API_BASE_URL}/smartlead`,
  headers: {
    'Content-Type': 'application/json',
  },
});

smartLeadApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const campaignEmailAccountApi = axios.create({
  baseURL: `${API_BASE_URL}/campaign_email_accounts`,
  headers: {
    'Content-Type': 'application/json',
  },
});

campaignEmailAccountApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const campaignService = {
  async getCampaigns(clientId?: string, agencyId?: string): Promise<Campaign[]> {
    const params = new URLSearchParams();
    if (clientId) params.append('clientId', clientId.toString());
    if (agencyId) params.append('agencyId', agencyId);
    
    const response = await campaignApi.get(`/?${params.toString()}`);
    return response.data.items || response.data;
  },

  async getCampaign(id: string): Promise<Campaign> {
    const response = await campaignApi.get(`/${id}`);
    return response.data.campaign || response.data;
  },

  async createCampaign(campaignData: CreateCampaignRequest): Promise<Campaign> {
    const response = await campaignApi.post('/', campaignData);
    return response.data.campaign || response.data;
  },

  async updateCampaign(id: string, campaignData: UpdateCampaignRequest): Promise<Campaign> {
    const response = await campaignApi.put(`/${id}`, campaignData);
    return response.data.campaign || response.data;
  },

  async deleteCampaign(id: string): Promise<void> {
    await campaignApi.delete(`/${id}`);
  },

  async getAvailableICPs(clientId: string): Promise<CampaignICPSelection[]> {
    const response = await campaignApi.get(`/available-icps/${clientId}`);
    return response.data.icps || response.data;
  },

  async getAvailableEmailAccounts(): Promise<EmailAccount[]> {
    const response = await campaignApi.get('/email-accounts');
    return response.data.accounts || response.data;
  },

  async selectCampaignICPs(campaignId: string, icpIds: string[]): Promise<Campaign> {
    const response = await campaignApi.post(`/${campaignId}/select-icps`, { icpIds });
    return response.data.campaign || response.data;
  },

  async selectEmailAccounts(campaignId: string, accountIds: string[]): Promise<Campaign> {
    const response = await campaignApi.post(`/${campaignId}/select-accounts`, { accountIds });
    return response.data.campaign || response.data;
  },

  async generateScript(request: ScriptGenerationRequest): Promise<ScriptGenerationResponse> {
    const response = await campaignApi.post('/generate-script', request);
    return response.data;
  },

  async generateScriptsBatch(requests: BatchScriptGenerationRequest[]): Promise<BatchScriptGenerationResponse> {
    const response = await campaignApi.post('/generate-scripts-batch', { requests });
    return response.data;
  },

  
  async getSmartLeadAccounts(options?: {
    limit?: number;
    offset?: number;
  }): Promise<PaginatedEmailAccountsResponse> {
    const params = new URLSearchParams();
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.offset) params.append('offset', options.offset.toString());
    
    const queryString = params.toString();
    const url = `/email-accounts${queryString ? `?${queryString}` : ''}`;
    const response = await smartLeadApi.get(url);
    
    let emailAccounts: any[] = [];
    let total = 0;
    let limit = options?.limit || 50;
    let offset = options?.offset || 0;
    
    const data = response.data;
    
    const mapAccount = (account: any): EmailAccount => {
    
      return {
        ...account,
        id: String(account.id || 0),
        smartLeadId: account.id ? String(account.id) : account.smartLeadId ? String(account.smartLeadId) : undefined
      };
    };
    
    
    const applyPagination = (accounts: any[], currentOffset: number = offset, currentLimit: number = limit): any[] => {
    
      const requestedLimit = options?.limit || currentLimit;
      const requestedOffset = options?.offset || currentOffset;
      
    
      if (requestedLimit && accounts.length > requestedLimit) {
        return accounts.slice(requestedOffset, requestedOffset + requestedLimit);
      }
      
      return accounts;
    };
    
    //
    if (Array.isArray(data)) {
      
      const allAccounts = data.map(mapAccount);
      total = allAccounts.length;
      emailAccounts = applyPagination(allAccounts, offset, limit);
    } else if (data.email_accounts && Array.isArray(data.email_accounts)) {
      const mappedAccounts = data.email_accounts.map(mapAccount);
      total = data.total || mappedAccounts.length;
      const currentLimit = data.limit || limit;
      const currentOffset = data.offset !== undefined ? data.offset : offset;
      limit = currentLimit;
      offset = currentOffset;
      emailAccounts = applyPagination(mappedAccounts, currentOffset, currentLimit);
    } else if (data.data && Array.isArray(data.data)) {
      const mappedAccounts = data.data.map(mapAccount);
      total = data.total || mappedAccounts.length;
      const currentLimit = data.limit || limit;
      const currentOffset = data.offset !== undefined ? data.offset : offset;
      limit = currentLimit;
      offset = currentOffset;
      emailAccounts = applyPagination(mappedAccounts, currentOffset, currentLimit);
    } else if (data.accounts && Array.isArray(data.accounts)) {
      const mappedAccounts = data.accounts.map(mapAccount);
      total = data.total || mappedAccounts.length;
      const currentLimit = data.limit || limit;
      const currentOffset = data.offset !== undefined ? data.offset : offset;
      limit = currentLimit;
      offset = currentOffset;
      emailAccounts = applyPagination(mappedAccounts, currentOffset, currentLimit);
    }
    
    return {
      accounts: emailAccounts,
      total: total,
      limit: limit,
      offset: offset,
      hasMore: (offset + emailAccounts.length) < total
    };
  },

  calculateEmailVolume(selectedAccounts: EmailAccount[], icpCount: number): EmailAccountSelection {
    const availableAccounts = selectedAccounts.filter(account => account.status === 'available');
    const totalDailyVolume = availableAccounts.reduce((sum, account) => sum + account.dailyLimit, 0);
    const emailsPerICP = icpCount > 0 ? Math.floor(totalDailyVolume / icpCount) : 0;

    return {
      selectedAccounts: availableAccounts,
      totalDailyVolume,
      emailsPerICP,
      icpCount
    };
  },
   
  async calculateDataNeeds(
    campaignId: string,
    constraints: {
      budget?: number;
      dailySendLimit: number;
      totalCampaignGoal: number;
    }
  ): Promise<DataNeedStatement> {
    const response = await campaignApi.post(`/${campaignId}/calculate-data-needs`, constraints);
    return response.data.statement as DataNeedStatement;
  },

 
  async analyzeDataGap(campaignId: string, icpId: string): Promise<DataGapAnalysis> {
    const response = await campaignApi.post(`/${campaignId}/${icpId}/analyze-data-gap`);
    return response.data.gapAnalysis as DataGapAnalysis;
  },

 
  async getDataRequirements(campaignId: string): Promise<DataRequirementsResponse> {
    const response = await campaignApi.get(`/${campaignId}/data-requirements`);
    return response.data.requirements as DataRequirementsResponse;
  },

 
  async getCampaignReview(campaignId: string): Promise<CampaignReviewResponse> {
    const response = await campaignApi.get(`/${campaignId}/review`);
    return response.data.review as CampaignReviewResponse;
  },

 
  async launchCampaign(campaignId: string): Promise<LaunchCampaignResponse> {
    const response = await campaignApi.post(`/${campaignId}/launch`);
    return response.data as LaunchCampaignResponse;
  },


  async searchSmartLead(criteria: SmartLeadSearchCriteria & { description?: string }): Promise<SmartLeadSearchResult> {
    const response = await campaignApi.post('/search-smartlead', criteria);
    return response.data.result as SmartLeadSearchResult;
  },
  async assignEmailAccounts(
    request: AssignEmailAccountsRequest
  ): Promise<AssignEmailAccountsResponse> {
    const response = await campaignEmailAccountApi.post('/', request);
    return response.data as AssignEmailAccountsResponse;
  },

  async getCampaignEmailAccounts(): Promise<CampaignEmailAccount[]> {
    const response = await campaignEmailAccountApi.get('/');
    return response.data.accounts || response.data || [];
  },

  async getCampaignEmailAccount(id: string): Promise<CampaignEmailAccount> {
    const response = await campaignEmailAccountApi.get(`/${id}`);
    return response.data.account || response.data;
  },

  async removeCampaignEmailAccount(id: string): Promise<void> {
    await campaignEmailAccountApi.delete(`/${id}`);
  },

  async getCampaignStatistics(
    campaignId: string,
    options?: CampaignStatisticsOptions
  ): Promise<CampaignStatistics> {
    const params = new URLSearchParams();
    if (options?.offset !== undefined) params.append('offset', options.offset.toString());
    if (options?.limit !== undefined) params.append('limit', options.limit.toString());
    if (options?.email_sequence_number !== undefined) {
      params.append('email_sequence_number', options.email_sequence_number.toString());
    }
    if (options?.email_status) params.append('email_status', options.email_status);

    const queryString = params.toString();
    const url = `campaigns/${campaignId}/statistics${queryString ? `?${queryString}` : ''}`;
    const response = await smartLeadApi.get(url);
    return response.data as CampaignStatistics;
  },

  async getCampaignAnalytics(campaignId: string): Promise<CampaignAnalytics> {
    const response = await smartLeadApi.get(`campaigns/${campaignId}/analytics`);
    return response.data as CampaignAnalytics;
  },

  async getCampaignAnalyticsByDate(
    campaignId: string,
    startDate: string,
    endDate: string
  ): Promise<CampaignAnalyticsByDate> {
    const params = new URLSearchParams();
    params.append('start_date', startDate);
    params.append('end_date', endDate);
    
    const response = await smartLeadApi.get(`campaigns/${campaignId}/analytics-by-date?${params.toString()}`);
    return response.data as CampaignAnalyticsByDate;
  },
};
