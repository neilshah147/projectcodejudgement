import apiService from './apiService';
import { AuthEndpoint } from './endpoints.auth';
export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

export interface SignupResponse {
  user_id: string;
}

export const signupService = {
  signUp: (data: SignupPayload): Promise<SignupResponse> =>
    apiService.post<SignupResponse>({ endpoint: AuthEndpoint.AUTH.SIGNUP, data: data as unknown as Record<string, any> }),
};
