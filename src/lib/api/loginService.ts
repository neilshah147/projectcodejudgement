import apiService from './apiService';
import { AuthEndpoint } from './endpoints.auth';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user_id: string;
  email: string;
  name: string;
  is_email_verified: number;
  role?: string;
}

export const loginService = {
  signIn: (data: LoginPayload): Promise<LoginResponse> =>
    apiService.post<LoginResponse>({ endpoint: AuthEndpoint.AUTH.SIGNIN, data: data as unknown as Record<string, any> }),
};
