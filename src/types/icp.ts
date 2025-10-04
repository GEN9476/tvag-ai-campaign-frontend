export interface ICP {
  id: number;
  version: number;
  status: string;
  createdAt: string;
  agencyId: number;
  clientId: number;
  adjustedDescription?: string;
  description: string;
}

export interface CreateICPRequest {
  version: number;
  status: string;
  agencyId: number;
  clientId: number;
  adjustedDescription?: string;
  description: string;
}

export interface UpdateICPRequest {
  version?: number;
  status?: string;
  adjustedDescription?: string;
  description?: string;
}

export interface ICPListResponse {
  items: ICP[];
}

export interface AIGeneratedICP {
  icp: ICP;
  generatedAt: string;
  confidence: number;
  suggestions: string[];
}

export interface AIGenerateRequest {
  clientId: number;
  agencyId: number;
  prompt?: string;
  context?: string;
}