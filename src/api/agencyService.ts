import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const agencyApi = axios.create({
  baseURL: `${API_BASE_URL}/agencies`,
  headers: {
    'Content-Type': 'application/json',
  },
});

agencyApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface Agency {
  id: string;
  name: string;
  username: string;
  createdAt: string;
  updatedAt: string;
}

export const agencyService = {
  async getAgencies(): Promise<Agency[]> {
    const response = await agencyApi.get('/');
    return response.data.agencies || response.data;
  },

  async getAgency(id: string): Promise<Agency> {
    const response = await agencyApi.get(`/${id}`);
    return response.data.agency || response.data;
  },
};
