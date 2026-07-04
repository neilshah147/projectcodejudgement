import apiService from './apiService';
import { AuthEndpoint } from './endpoints.auth';

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface VerifyOtpResponse {
  token: string;
  user_id: string;
  role?: string;
}

export const verifyOtpService = {
  verifyOtp: (data: VerifyOtpPayload): Promise<VerifyOtpResponse> =>
    apiService.post<VerifyOtpResponse>({ endpoint: AuthEndpoint.AUTH.VERIFY_OTP, data: data as unknown as Record<string, any> }),

  resendOtp: (email: string): Promise<void> =>
    apiService.post<void>({ endpoint: AuthEndpoint.AUTH.RESEND_OTP, data: { email } }),
};
