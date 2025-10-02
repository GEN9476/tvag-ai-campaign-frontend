export interface ICP {
  id: string;
  clientId: string;
  name: string;
  description: string;
  demographics: {
    ageRange: string;
    gender: string;
    income: string;
    location: string;
    education: string;
  };
  psychographics: {
    interests: string[];
    values: string[];
    lifestyle: string;
    painPoints: string[];
  };
  behavior: {
    buyingPatterns: string;
    preferredChannels: string[];
    decisionMakingProcess: string;
  };
  status: 'draft' | 'review' | 'approved' | 'rejected';
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateICPRequest {
  clientId: string;
  name: string;
  description: string;
  demographics: ICP['demographics'];
  psychographics: ICP['psychographics'];
  behavior: ICP['behavior'];
}

export interface UpdateICPRequest extends Partial<CreateICPRequest> {
  id: string;
}

export interface ICPGenerationRequest {
  clientId: string;
  numberOfICPs: number;
  context: string;
}
