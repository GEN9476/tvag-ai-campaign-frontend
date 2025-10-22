export interface Client {
  id:   string;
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
  id: string;
}

export interface ClientListResponse {
  items: Client[];
}
