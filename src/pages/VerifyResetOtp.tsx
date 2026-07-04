import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Loader2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { verifyResetOtpService } from '@/lib/api/verifyResetOtpService';
import { toast } from '@/lib/toast';
import AuthAuroraShell from '@/components/AuthAuroraShell';

const VerifyResetOtp = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email: string = location.state?.email ?? '';

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!email) navigate('/forgot-password');
  }, [email, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleVerify = async () => {
    if (otp.length !== 6) {
      toast.error('Please enter the complete 6-digit code');
      return;
    }
    setLoading(true);
    try {
      const response = await verifyResetOtpService.verifyResetOtp({ email, otp });
      if (response?.reset_token) {
        navigate('/reset-password', { state: { reset_token: response.reset_token } });
      }
    } catch {
      setOtp('');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await verifyResetOtpService.resendResetOtp(email);
      setCooldown(60);
    } catch {
      // error toast handled by interceptor
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthAuroraShell>
      <div className="mb-6 space-y-3 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 ring-1 ring-border/40">
          <ShieldCheck className="h-6 w-6 text-primary" />
        </div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Enter reset code</h1>
        <p className="text-sm text-muted-foreground">
          We sent a 6-digit code to{' '}
          <span className="font-medium text-foreground">{email}</span>
        </p>
      </div>

      <div className="space-y-6">
        <div className="flex justify-center">
          <InputOTP maxLength={6} value={otp} onChange={setOtp}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </div>

        <Button
          onClick={handleVerify}
          disabled={loading || otp.length < 6}
          className="h-11 w-full rounded-full bg-primary/15 text-primary shadow-sm transition-all duration-150 hover:bg-primary/25 active:scale-[0.98]"
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Verify code
        </Button>

        <div className="text-center text-sm text-muted-foreground">
          Didn't receive the code?{' '}
          {cooldown > 0 ? (
            <span className="text-muted-foreground">Resend in {cooldown}s</span>
          ) : (
            <button
              onClick={handleResend}
              disabled={resending}
              className="font-medium text-primary hover:underline disabled:opacity-50"
            >
              {resending ? 'Sending…' : 'Resend code'}
            </button>
          )}
        </div>

        <p className="text-center text-sm text-muted-foreground">
          <Link to="/forgot-password" className="text-primary hover:underline">
            Back
          </Link>
        </p>
      </div>
    </AuthAuroraShell>
  );
};

export default VerifyResetOtp;
