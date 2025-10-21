export interface Client {
  id: number;
  name: string;
  agencyId: string;
  company: string;
  contactEmail: string;
  website: string;
  phone: string;
  primaryOffer: string;
  industry: string;
  targetMarket: string;
  additionalContext: string;
  maxCampaigns: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClientRequest {
  name: string;
  agencyId: string;
  company: string;
  contactEmail: string;
  website: string;
  phone: string;
  primaryOffer: string;
  industry: string;
  targetMarket: string;
  additionalContext: string;
  maxCampaigns: number;
}

export interface UpdateClientRequest extends Partial<CreateClientRequest> {
  id: number;
}

export interface ClientListResponse {
  items: Client[];
}
