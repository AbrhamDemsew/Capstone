import { useEffect, useMemo, useState } from 'react';
import { Shield, Lock, Phone, AlertCircle, CheckCircle, Loader2, Mail, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Footer } from '@/components/Footer';
import { useNavigate } from 'react-router-dom';
import { useVerifyFaydaMutation, useVerifyOtpMutation, useAdminLoginMutation } from '@/services/api';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { setCredentials } from '@/store/slices/authSlice';

type LoginMode = 'voter' | 'admin';

const getErrorMessage = (error: unknown) => {
  if (typeof error === 'string') return error;
  if (error && typeof error === 'object' && 'data' in error) {
    const data = error as { data?: { message?: string; error?: string } };
    return data.data?.message || data.data?.error || 'Something went wrong. Please try again.';
  }
  return 'Something went wrong. Please try again.';
};

export default function Login() {
  const [mode, setMode] = useState<LoginMode>('voter');
  const [faydaId, setFaydaId] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [error, setError] = useState('');
  const [otpRecipient, setOtpRecipient] = useState('');

  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [verifyFayda, { isLoading: isSendingOtp }] = useVerifyFaydaMutation();
  const [verifyOtp, { isLoading: isVerifyingOtp }] = useVerifyOtpMutation();
  const [adminLogin, { isLoading: isAdminLoading }] = useAdminLoginMutation();

  useEffect(() => {
    if (!user) return;
    if (user.role === 'admin') {
      navigate('/admin', { replace: true });
    } else {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const voterButtonDisabled = useMemo(() => !faydaId || !phone, [faydaId, phone]);

  const handleSendOtp = async () => {
    if (voterButtonDisabled) {
      setError('Please provide your FIN number and phone number.');
      return;
    }

    setError('');
    try {
      const response = await verifyFayda({ FIN_number: faydaId, phone_number: phone }).unwrap();
      setOtpRecipient(response.name);
      setStep('otp');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleVoterLogin = async () => {
    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP.');
      return;
    }

    setError('');
    try {
      const response = await verifyOtp({ FIN_number: faydaId, OTP: otp }).unwrap();
      dispatch(
        setCredentials({
          accessToken: response.accessToken,
          user: {
            id: response.voter.id,
            role: 'voter',
            name: response.voter.name,
            FIN_number: response.voter.FIN_number,
            hasVoted: response.voter.hasVoted ?? false,
            activeElectionId: response.voter.activeElectionId ?? null,
          },
        }),
      );
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleAdminLogin = async () => {
    if (!adminEmail || !adminPassword) {
      setError('Please enter both email and password.');
      return;
    }

    setError('');
    try {
      const response = await adminLogin({ email: adminEmail, password: adminPassword }).unwrap();
      dispatch(
        setCredentials({
          accessToken: response.accessToken,
          user: {
            id: response.admin.id,
            role: 'admin',
            name: response.admin.name,
            email: response.admin.email,
          },
        }),
      );
      navigate('/admin');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const resetVoterFlow = () => {
    setStep('credentials');
    setOtp('');
    setOtpRecipient('');
    setError('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="ethiopia-stripe" />

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md animate-scale-in">
          <div className="text-center mb-8">
            <div className="inline-flex p-3 rounded-xl hero-gradient mb-4">
              <Shield className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="font-display text-2xl font-bold text-foreground mb-2">
              Login to FaydaVote
            </h1>
            <p className="text-muted-foreground text-sm">
              Secure access for voters and administrators
            </p>
          </div>

          <div className="bg-card border border-border rounded-2xl shadow-card p-6 md:p-8">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-accent/10 mb-6">
              <Lock className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <p className="text-sm text-accent">
                Your session is protected with OTP + JWT. Admins use email/password with MFA-ready tokens.
              </p>
            </div>

            <div className="bg-muted rounded-full p-1 grid grid-cols-2 mb-6">
              <button
                type="button"
                className={`rounded-full py-2 text-sm font-medium transition ${
                  mode === 'voter' ? 'bg-card text-foreground shadow-card' : 'text-muted-foreground'
                }`}
                onClick={() => {
                  setMode('voter');
                  resetVoterFlow();
                }}
              >
                Voter Login
              </button>
              <button
                type="button"
                className={`rounded-full py-2 text-sm font-medium transition ${
                  mode === 'admin' ? 'bg-card text-foreground shadow-card' : 'text-muted-foreground'
                }`}
                onClick={() => {
                  setMode('admin');
                  setError('');
                }}
              >
                Admin Login
              </button>
            </div>

            {mode === 'voter' ? (
              <div className="space-y-4">
                {step === 'credentials' ? (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="fayda-id">Fayda FIN Number</Label>
                      <Input
                        id="fayda-id"
                        placeholder="e.g., 0012-1234-5678"
                        value={faydaId}
                        onChange={(e) => setFaydaId(e.target.value.toUpperCase())}
                        className="h-12"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="phone"
                          placeholder="+251 9XX XXX XXX"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="h-12 pl-10"
                        />
                      </div>
                    </div>
                    {error && (
                      <div className="flex items-center gap-2 text-destructive text-sm">
                        <AlertCircle className="h-4 w-4" />
                        {error}
                      </div>
                    )}
                    <Button
                      variant="hero"
                      className="w-full h-12"
                      onClick={handleSendOtp}
                      disabled={voterButtonDisabled || isSendingOtp}
                    >
                      {isSendingOtp ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending OTP...
                        </>
                      ) : (
                        'Send OTP'
                      )}
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2 text-sm text-accent mb-4">
                      <CheckCircle className="h-4 w-4" />
                      OTP sent to {phone}{otpRecipient ? ` for ${otpRecipient}` : ''}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="otp">Enter 6-digit OTP</Label>
                      <Input
                        id="otp"
                        placeholder="000000"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="h-12 text-center text-2xl tracking-widest font-mono"
                        maxLength={6}
                      />
                      <p className="text-xs text-muted-foreground text-center">
                        For the demo environment, enter any 6 digits.
                      </p>
                    </div>
                    {error && (
                      <div className="flex items-center gap-2 text-destructive text-sm">
                        <AlertCircle className="h-4 w-4" />
                        {error}
                      </div>
                    )}
                    <Button
                      variant="accent"
                      className="w-full h-12"
                      onClick={handleVoterLogin}
                      disabled={isVerifyingOtp}
                    >
                      {isVerifyingOtp ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Verifying...
                        </>
                      ) : (
                        <>
                          <Lock className="h-4 w-4" />
                          Verify & Login
                        </>
                      )}
                    </Button>
                    <Button variant="ghost" className="w-full" onClick={resetVoterFlow}>
                      Back to credentials
                    </Button>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="admin-email">Admin Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="admin-email"
                      type="email"
                      placeholder="admin@fayda.gov"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="h-12 pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-password">Password</Label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="admin-password"
                      type="password"
                      placeholder="••••••••"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="h-12 pl-10"
                    />
                  </div>
                </div>
                {error && (
                  <div className="flex items-center gap-2 text-destructive text-sm">
                    <AlertCircle className="h-4 w-4" />
                    {error}
                  </div>
                )}
                <Button
                  variant="hero"
                  className="w-full h-12"
                  onClick={handleAdminLogin}
                  disabled={isAdminLoading}
                >
                  {isAdminLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    'Sign in as Admin'
                  )}
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  Admin accounts are provisioned by the National Election Board.
                </p>
              </div>
            )}

            <div className="mt-6 p-4 rounded-lg bg-muted border border-border">
              <p className="text-xs font-medium text-muted-foreground mb-2">Demo Guidance</p>
              <div className="space-y-1 text-xs text-muted-foreground">
                <p><strong>Voter:</strong> Use a FIN + phone number that exists in the Fayda mock API.</p>
                <p><strong>Admin:</strong> Use credentials stored in your PostgreSQL <code>admins</code> table.</p>
              </div>
            </div>
          </div>

          <div className="text-center mt-6">
            <Button variant="link" onClick={() => navigate('/')}>
              ← Back to Home
            </Button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
