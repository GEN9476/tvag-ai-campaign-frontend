export interface Client {
  id: string;
  company: string;
  email: string;
  website: string;
  phone: string;
  primaryOffer: string;
  industry: string;
  targetMarket: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClientRequest {
  company: string;
  email: string;
  website: string;
  phone: string;
  primaryOffer: string;
  industry: string;
  targetMarket: string;
  notes: string;
}

export interface UpdateClientRequest extends Partial<CreateClientRequest> {
  id: string;
}
