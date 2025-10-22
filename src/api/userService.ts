import axios from 'axios';
import type { LoginResponse, RegisterResponse } from '../types/user';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const userApi = axios.create({
  baseURL: `${API_BASE_URL}`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const userService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await userApi.post('/users/login', { email, password });
    return response.data;
  },
  async register(email: string, password: string, firstName: string, lastName: string, role: string, agencyName: string, agencyUsername: string): Promise<RegisterResponse> {
    const response = await userApi.post('/users/signup', { email, password, firstName, lastName, role, agencyName, agencyUsername });
    return response.data;
  },
  async registerWithExistingAgency(email: string, password: string, firstName: string, lastName: string, role: string, agencyId: string): Promise<RegisterResponse> {
    const response = await userApi.post('/users/signup', { email, password, firstName, lastName, role, agencyId });
    return response.data;
  },
};



