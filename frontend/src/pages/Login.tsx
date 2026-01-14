import { useState } from 'react';
import { Shield, Lock, Phone, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [faydaId, setFaydaId] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSendOtp = () => {
    if (!faydaId || !phone) {
      setError('Please fill in all fields');
      return;
    }
    setError('');
    setStep('otp');
  };

  const handleLogin = async () => {
    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    const success = await login(faydaId, phone);
    
    if (success) {
      // Check if admin
      if (faydaId === 'ADMIN-001') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } else {
      setError('Invalid Fayda ID or phone number. Try: FYD-1234-5678');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="ethiopia-stripe" />
      
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md animate-scale-in">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex p-3 rounded-xl hero-gradient mb-4">
              <Shield className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="font-display text-2xl font-bold text-foreground mb-2">
              Login to FaydaVote
            </h1>
            <p className="text-muted-foreground text-sm">
              Secure authentication using your Fayda National ID
            </p>
          </div>

          {/* Login Card */}
          <div className="bg-card border border-border rounded-2xl shadow-card p-6 md:p-8">
            {/* Security Notice */}
            <div className="flex items-start gap-3 p-3 rounded-lg bg-accent/10 mb-6">
              <Lock className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <p className="text-sm text-accent">
                Your identity is verified using Fayda (simulated for demo purposes)
              </p>
            </div>

            {step === 'credentials' ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fayda-id">Fayda ID Number</Label>
                  <Input
                    id="fayda-id"
                    placeholder="e.g., FYD-1234-5678"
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
                >
                  Send OTP
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-accent mb-4">
                  <CheckCircle className="h-4 w-4" />
                  OTP sent to {phone}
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
                    For demo, enter any 6 digits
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
                  onClick={handleLogin}
                  disabled={isLoading}
                >
                  {isLoading ? (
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

                <Button 
                  variant="ghost" 
                  className="w-full" 
                  onClick={() => {
                    setStep('credentials');
                    setOtp('');
                    setError('');
                  }}
                >
                  Back to credentials
                </Button>
              </div>
            )}

            {/* Demo credentials */}
            <div className="mt-6 p-4 rounded-lg bg-muted border border-border">
              <p className="text-xs font-medium text-muted-foreground mb-2">Demo Credentials:</p>
              <div className="space-y-1 text-xs text-muted-foreground">
                <p><strong>Voter:</strong> FYD-1234-5678 | Any phone</p>
                <p><strong>Admin:</strong> ADMIN-001 | Any phone</p>
              </div>
            </div>
          </div>

          {/* Back to home */}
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
