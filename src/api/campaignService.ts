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
  SmartLeadSearchResult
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

  
  async getSmartLeadAccounts(): Promise<EmailAccount[]> {
    
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          {
            id: '1',
            email: 'john.doe@company.com',
            status: 'available',
            dailyLimit: 20,
            currentUsage: 0,
            provider: 'SmartLead',
            smartLeadId: 'sl_001'
          },
          {
            id: '2',
            email: 'jane.smith@company.com',
            status: 'available',
            dailyLimit: 20,
            currentUsage: 0,
            provider: 'SmartLead',
            smartLeadId: 'sl_002'
          },
          {
            id: '3',
            email: 'mike.wilson@company.com',
            status: 'available',
            dailyLimit: 20,
            currentUsage: 0,
            provider: 'SmartLead',
            smartLeadId: 'sl_003'
          },
          {
            id: '4',
            email: 'sarah.jones@company.com',
            status: 'in_use',
            dailyLimit: 20,
            currentUsage: 15,
            provider: 'SmartLead',
            smartLeadId: 'sl_004'
          },
          {
            id: '5',
            email: 'david.brown@company.com',
            status: 'available',
            dailyLimit: 20,
            currentUsage: 0,
            provider: 'SmartLead',
            smartLeadId: 'sl_005'
          },
          {
            id: '6',
            email: 'lisa.davis@company.com',
            status: 'suspended',
            dailyLimit: 20,
            currentUsage: 0,
            provider: 'SmartLead',
            smartLeadId: 'sl_006'
          },
          {
            id: '7',
            email: 'tom.miller@company.com',
            status: 'available',
            dailyLimit: 20,
            currentUsage: 0,
            provider: 'SmartLead',
            smartLeadId: 'sl_007'
          },
          {
            id: '8',
            email: 'amy.garcia@company.com',
            status: 'available',
            dailyLimit: 20,
            currentUsage: 0,
            provider: 'SmartLead',
            smartLeadId: 'sl_008'
          }
        ]);
      }, 500);
    });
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
};
