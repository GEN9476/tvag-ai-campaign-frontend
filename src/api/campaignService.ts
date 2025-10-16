import axios from 'axios';
import type { Campaign, CreateCampaignRequest, UpdateCampaignRequest, CampaignICPSelection, EmailAccount, ScriptGenerationRequest, ScriptGenerationResponse } from '../types/campaign';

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
  async getCampaigns(clientId?: number, agencyId?: number): Promise<Campaign[]> {
    const params = new URLSearchParams();
    if (clientId) params.append('clientId', clientId.toString());
    if (agencyId) params.append('agencyId', agencyId.toString());
    
    const response = await campaignApi.get(`/?${params.toString()}`);
    return response.data.items || response.data;
  },

  async getCampaign(id: number): Promise<Campaign> {
    const response = await campaignApi.get(`/${id}`);
    return response.data.campaign || response.data;
  },

  async createCampaign(campaignData: CreateCampaignRequest): Promise<Campaign> {
    const response = await campaignApi.post('/', campaignData);
    return response.data.campaign || response.data;
  },

  async updateCampaign(id: number, campaignData: UpdateCampaignRequest): Promise<Campaign> {
    const response = await campaignApi.put(`/${id}`, campaignData);
    return response.data.campaign || response.data;
  },

  async deleteCampaign(id: number): Promise<void> {
    await campaignApi.delete(`/${id}`);
  },

  async getAvailableICPs(clientId: number): Promise<CampaignICPSelection[]> {
    const response = await campaignApi.get(`/available-icps/${clientId}`);
    return response.data.icps || response.data;
  },

  async getAvailableEmailAccounts(): Promise<EmailAccount[]> {
    const response = await campaignApi.get('/email-accounts');
    return response.data.accounts || response.data;
  },

  async selectCampaignICPs(campaignId: number, icpIds: number[]): Promise<Campaign> {
    const response = await campaignApi.post(`/${campaignId}/select-icps`, { icpIds });
    return response.data.campaign || response.data;
  },

  async selectEmailAccounts(campaignId: number, accountIds: number[]): Promise<Campaign> {
    const response = await campaignApi.post(`/${campaignId}/select-accounts`, { accountIds });
    return response.data.campaign || response.data;
  },

  async generateScript(request: ScriptGenerationRequest): Promise<ScriptGenerationResponse> {
    const response = await campaignApi.post('/generate-script', request);
    return response.data;
  },
};
