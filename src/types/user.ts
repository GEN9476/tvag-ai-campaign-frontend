export interface UserDataObject {
  id: string;                    
  email: string;
  firstName: string;
  lastName: string;
  passwordHash: string;
  role: string;
  createdAt: string;
  updatedAt: string;             
  agencyId: string;              
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: string;
  agencyName: string;            
  username: string;              
}

export interface LoginResponse {
  token: string;
  user: Omit<UserDataObject, 'passwordHash'>;
}

export interface RegisterResponse {
  user: Omit<UserDataObject, 'passwordHash'>;
}
