export interface ICP {
  id: string;
  version: number;
  status: string;
  createdAt: string;
  agencyId: string;               
  clientId: string;
  adjustedDescription?: string;
  description: string;
}

export interface CreateICPRequest {
  version: number;
  status: string;
  agencyId: string;             
  clientId: string;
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
  clientId: string;
  agencyId: string;               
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

export interface BatchICPRevisionRequest {
  icpId: string;
  revisionRequest: string;
}

export interface BatchICPRevisionResponse {
  icps: ICPRevisionResponse[];
  totalRevised: number;
  revisedAt: string;
}