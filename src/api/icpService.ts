import axios from 'axios';
import type { ICP, CreateICPRequest, UpdateICPRequest, ICPGenerationRequest } from '../types/icp';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const icpApi = axios.create({
  baseURL: `${API_BASE_URL}/icps`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
icpApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const icpService = {
  async getICPsByClient(clientId: string): Promise<ICP[]> {
    const response = await icpApi.get(`/client/${clientId}`);
    return response.data;
  },

  async getICP(id: string): Promise<ICP> {
    const response = await icpApi.get(`/${id}`);
    return response.data;
  },

  async generateICPs(request: ICPGenerationRequest): Promise<ICP[]> {
    const response = await icpApi.post('/generate', request);
    return response.data;
  },

  async createICP(icpData: CreateICPRequest): Promise<ICP> {
    const response = await icpApi.post('/', icpData);
    return response.data;
  },

  async updateICP(id: string, icpData: UpdateICPRequest): Promise<ICP> {
    const response = await icpApi.put(`/${id}`, icpData);
    return response.data;
  },

  async conversationalEdit(id: string, editInstructions: string): Promise<ICP> {
    const response = await icpApi.post(`/${id}/conversational-edit`, {
      instructions: editInstructions,
    });
    return response.data;
  },

  async approveICP(id: string): Promise<ICP> {
    const response = await icpApi.post(`/${id}/approve`);
    return response.data;
  },

  async rejectICP(id: string, reason?: string): Promise<ICP> {
    const response = await icpApi.post(`/${id}/reject`, { reason });
    return response.data;
  },

  async deleteICP(id: string): Promise<void> {
    await icpApi.delete(`/${id}`);
  },
};
