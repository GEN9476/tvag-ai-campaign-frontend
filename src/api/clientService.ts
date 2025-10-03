import axios from 'axios';
import type { Client, CreateClientRequest, UpdateClientRequest } from '../types/client';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const clientApi = axios.create({
  baseURL: `${API_BASE_URL}/clients`,
  headers: {
    'Content-Type': 'application/json',
  },
});

clientApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const clientService = {
  async getClients(): Promise<Client[]> {
    const response = await clientApi.get('/'); 
    return response.data.items || response.data;
  },

  async getClient(id: number): Promise<Client> {
    const response = await clientApi.get(`/${id}`);
    return response.data.client || response.data;
  },

  async createClient(clientData: CreateClientRequest): Promise<Client> {
    const response = await clientApi.post('/', clientData);
    return response.data.client || response.data;
  },

  async updateClient(id: number, clientData: UpdateClientRequest): Promise<Client> {
    const response = await clientApi.put(`/${id}`, clientData);
    return response.data.client || response.data;
  },

  async deleteClient(id: number): Promise<void> {
    await clientApi.delete(`/${id}`);
  },
};
