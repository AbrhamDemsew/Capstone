import { useMemo } from 'react';
import { CheckCircle2, Shield, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useAppSelector } from '@/hooks/redux';
import { useGetElectionsQuery, useGetVoterStatusQuery, type Candidate, type Election } from '@/services/api';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';

export default function Confirmation() {
  const user = useAppSelector((state) => state.auth.user);
  const navigate = useNavigate();
  const location = useLocation<{ candidate?: Candidate; election?: Election }>();
  const { data: elections } = useGetElectionsQuery(undefined, {
    skip: !user,
  });
  const activeElectionId = useMemo(() => user?.activeElectionId ?? elections?.[0]?.id, [user?.activeElectionId, elections]);
  const { data: statusData } = useGetVoterStatusQuery(activeElectionId ?? 0, {
    skip: !user || user.role !== 'voter' || !activeElectionId,
  });
  const candidate = location.state?.candidate || statusData?.candidate;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  if (!user.hasVoted) {
    return <Navigate to="/vote" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8 flex items-center justify-center">
        <div className="max-w-md w-full text-center animate-scale-in">
          {/* Success Icon */}
          <div className="mb-6">
            <div className="inline-flex p-6 rounded-full bg-accent/10 mb-4">
              <CheckCircle2 className="h-16 w-16 text-accent" />
            </div>
          </div>

          {/* Success Message */}
          <h1 className="font-display text-3xl font-bold text-foreground mb-3">
            Vote Submitted Successfully!
          </h1>
          <p className="text-muted-foreground mb-8">
            Thank you for participating in the democratic process. Your vote has been securely recorded.
          </p>

          {/* Info Card */}
          <div className="bg-card border border-border rounded-2xl p-6 mb-8 text-left space-y-4">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-foreground text-sm">Your vote is secure</h3>
                <p className="text-xs text-muted-foreground">
                  Your vote has been encrypted and stored anonymously.
                </p>
              </div>
            </div>
            
            <div className="h-px bg-border" />
            
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Voter ID:</span>
              <code className="px-2 py-1 rounded bg-muted text-foreground font-mono text-xs">
                {user.FIN_number || 'Hidden'}
              </code>
            </div>
            {candidate && (
              <div className="rounded-lg border border-border p-4">
                <p className="text-xs text-muted-foreground mb-1">You voted for</p>
                <p className="font-display font-semibold text-foreground">{candidate.name}</p>
                <p className="text-sm text-primary">{candidate.party || 'Independent'}</p>
              </div>
            )}
            
            <div className="p-3 rounded-lg bg-accent/10 border border-accent/20">
              <p className="text-sm text-accent font-medium">
                Each voter can vote only once. You cannot change your vote after submission.
              </p>
            </div>
          </div>

          {/* Action Button */}
          <Button
            variant="hero"
            size="lg"
            onClick={() => navigate('/dashboard')}
            className="w-full sm:w-auto"
          >
            Return to Dashboard
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
}
