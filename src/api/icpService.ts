import axios from 'axios';
import type { ICP, CreateICPRequest, UpdateICPRequest, AIGenerateRequest, AIGenerateResponse, RevisionRequest, ICPRevisionResponse } from '../types/icp';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const icpApi = axios.create({
  baseURL: `${API_BASE_URL}/icps`,
  headers: {
    'Content-Type': 'application/json',
  },
});

icpApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const icpService = {
  async getICPs(clientId?: number, agencyId?: number): Promise<ICP[]> {
    const params = new URLSearchParams();
    if (clientId) params.append('clientId', clientId.toString());
    if (agencyId) params.append('agencyId', agencyId.toString());
    
    const response = await icpApi.get(`/?${params.toString()}`);
    return response.data.items;
  },
  async getICPsByClient(clientId: number): Promise<ICP[]> {
    const response = await icpApi.get(`/?clientId=${clientId}`);
    return response.data.items;
  },

  async getICP(id: number): Promise<ICP> {
    const response = await icpApi.get(`/${id}`);
    return response.data.icp;
  },

  async createICP(icpData: CreateICPRequest): Promise<ICP> {
    const response = await icpApi.post('/', icpData);
    return response.data.icp;
  },

  async updateICP(id: number, icpData: UpdateICPRequest): Promise<ICP> {
    const response = await icpApi.put(`/${id}`, icpData);
    return response.data.icp;
  },

  async deleteICP(id: number): Promise<void> {
    await icpApi.delete(`/${id}`);
  },

  async generateICP(request: AIGenerateRequest): Promise<AIGenerateResponse> {
    const response = await icpApi.post('/generate', request);
    return response.data;
  },

  async reviseICP(icpId: number, revisionRequest: RevisionRequest): Promise<ICPRevisionResponse> {
    const response = await icpApi.put(`/${icpId}/revise`, revisionRequest);
    return response.data;
  },

  async approveICP(icpId: number): Promise<ICP> {
    const response = await icpApi.put(`/${icpId}/approve`);
    return response.data.icp;
  },

  async rejectICP(icpId: number): Promise<void> {
    await icpApi.delete(`/${icpId}`);
  },
};
