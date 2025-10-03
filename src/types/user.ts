export interface UserDataObject {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  passwordHash: string;
  role: string;
  createdAt: string;
  agencyId: number;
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
  agencyId: number;
}

export interface LoginResponse {
  token: string;
  user: Omit<UserDataObject, 'passwordHash'>;
}

export interface RegisterResponse {
  user: Omit<UserDataObject, 'passwordHash'>;
}
