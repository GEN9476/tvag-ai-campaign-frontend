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
  icp: ICP
}

export interface AIGenerateRequest {
  clientId: number;
  agencyId: number;
  numberOfICPs?: number;
  industry?: string;
  prompt?: string;
  context?: string;
}

export interface AIGenerateResponse {
  icps: ICP[];
  totalGenerated: number;
  remainingQuota: number;
  suggestions: string[];
}

export interface RevisionRequest {
  revisionRequest: string;
}

export interface ICPRevisionResponse {
  icp: ICP;
  revisedAt: string;
  confidence: number;
}