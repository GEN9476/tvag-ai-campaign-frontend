import axios from 'axios';
import type { 
  LeadDataObject,
  LeadUploadResponse,
  LeadUploadFromS3Request,
  LeadUploadStatus
} from '../types/campaign';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const leadApi = axios.create({
  baseURL: `${API_BASE_URL}/leads`,
  headers: {
    'Content-Type': 'application/json',
  },
});

leadApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const leadService = {
  /**
   
   * @param file 
   * @param clientId 
   * @param agencyId 
   * @returns
   */
  async uploadLeadsFromCSV(
    file: File,
    clientId: string,
    agencyId: string
  ): Promise<LeadUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('clientId', clientId);
    formData.append('agencyId', agencyId);

    const response = await leadApi.post('/upload-csv', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data as LeadUploadResponse;
  },

  /**
   * Upload leads from S3
   * @param request - S3 upload request with bucket, key, and metadata
   * @returns Upload response with statistics
   */
  async uploadLeadsFromS3(
    request: LeadUploadFromS3Request
  ): Promise<LeadUploadResponse> {
    const response = await leadApi.post('/upload-s3', request);
    return response.data as LeadUploadResponse;
  },

  /**
   * Get upload status for a batch upload
   * @param uploadId - Upload batch ID
   * @returns Upload status information
   */
  async getUploadStatus(uploadId: string): Promise<LeadUploadStatus> {
    const response = await leadApi.get(`/upload-status/${uploadId}`);
    return response.data as LeadUploadStatus;
  },

  /**
   * Get leads for a client
   * @param clientId - Client ID
   * @param agencyId - Optional agency ID filter
   * @returns List of leads
   */
  async getLeads(clientId?: string, agencyId?: string): Promise<LeadDataObject[]> {
    const params = new URLSearchParams();
    if (clientId) params.append('clientId', clientId);
    if (agencyId) params.append('agencyId', agencyId);

    const queryString = params.toString();
    const url = `/${queryString ? `?${queryString}` : ''}`;
    const response = await leadApi.get(url);
    
    return response.data.leads || response.data || [];
  },

  /**
   * Get lead by ID
   * @param leadId - Lead ID
   * @returns Lead data
   */
  async getLead(leadId: string): Promise<LeadDataObject> {
    const response = await leadApi.get(`/${leadId}`);
    return response.data.lead || response.data;
  },

  /**
   * Delete a lead
   * @param leadId - Lead ID
   */
  async deleteLead(leadId: string): Promise<void> {
    await leadApi.delete(`/${leadId}`);
  },
};

