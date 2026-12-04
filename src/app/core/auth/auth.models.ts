// Same shapes as the API's AuthModels.cs. Hand-written for now (decision: typed services, R6.7).

export type Role = 'Admin' | 'User';

export interface CurrentUser {
  id: number;
  username: string;
  email: string;
  role: Role;
  employeeId: number | null;
}

export interface AuthResponse {
  accessToken: string;
  /** ISO date (UTC). */
  accessTokenExpiresAt: string;
  user: CurrentUser;
}

export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}
