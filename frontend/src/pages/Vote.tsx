import { useState } from 'react';
import { User, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const candidates = [
  {
    id: '1',
    name: 'Dr. Almaz Tesfaye',
    party: 'Unity Progress Party',
    description: 'Former Minister of Education with 15 years of public service experience.',
    color: 'bg-primary',
  },
  {
    id: '2',
    name: 'Ato Bekele Girma',
    party: 'Ethiopian Democratic Alliance',
    description: 'Economist and advocate for sustainable development initiatives.',
    color: 'bg-accent',
  },
  {
    id: '3',
    name: 'W/ro Hiwot Mengistu',
    party: "People's Reform Coalition",
    description: 'Human rights lawyer focused on constitutional reform.',
    color: 'bg-gold',
  },
  {
    id: '4',
    name: 'Ato Dawit Hailu',
    party: 'National Development Front',
    description: 'Agricultural specialist promoting rural development programs.',
    color: 'bg-destructive',
  },
];

export default function Vote() {
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { user, isAuthenticated, setHasVoted } = useAuth();
  const navigate = useNavigate();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.hasVoted) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmitVote = async () => {
    setIsSubmitting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setHasVoted();
    navigate('/confirmation');
  };

  const selectedCandidateInfo = candidates.find(c => c.id === selectedCandidate);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-8 animate-fade-in">
            <h1 className="font-display text-3xl font-bold text-foreground mb-2">
              Cast Your Vote
            </h1>
            <p className="text-muted-foreground">
              Select one candidate from the list below
            </p>
          </div>

          {/* Warning */}
          <div className="flex items-start gap-3 p-4 rounded-lg bg-gold/10 border border-gold/30 mb-6 animate-slide-up">
            <AlertTriangle className="h-5 w-5 text-gold shrink-0 mt-0.5" />
            <p className="text-sm text-foreground">
              <strong>Important:</strong> You can only vote once. Please review your selection carefully before submitting.
            </p>
          </div>

          {/* Candidates */}
          <div className="space-y-4 mb-8">
            {candidates.map((candidate, index) => (
              <button
                key={candidate.id}
                onClick={() => setSelectedCandidate(candidate.id)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 animate-slide-up ${
                  selectedCandidate === candidate.id
                    ? 'border-primary bg-primary/5 shadow-trust'
                    : 'border-border bg-card hover:border-primary/50 hover:shadow-card'
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className={`p-3 rounded-full ${candidate.color}/10`}>
                    <User className={`h-6 w-6 ${candidate.color.replace('bg-', 'text-')}`} />
                  </div>

                  {/* Info */}
                  <div className="flex-1">
                    <h3 className="font-display font-semibold text-lg text-foreground">
                      {candidate.party}
                    </h3>
                    <p className="text-sm font-medium text-primary mb-1">
                      Representative: {candidate.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {candidate.description}
                    </p>
                  </div>

                  {/* Radio indicator */}
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    selectedCandidate === candidate.id
                      ? 'border-primary bg-primary'
                      : 'border-muted-foreground/30'
                  }`}>
                    {selectedCandidate === candidate.id && (
                      <CheckCircle2 className="h-4 w-4 text-primary-foreground" />
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Submit Button */}
          <Button
            variant="accent"
            size="xl"
            className="w-full"
            disabled={!selectedCandidate}
            onClick={() => setShowConfirmation(true)}
          >
            <CheckCircle2 className="h-5 w-5" />
            Submit Vote
          </Button>

          {/* Back Link */}
          <div className="text-center mt-4">
            <Button variant="ghost" onClick={() => navigate('/dashboard')}>
              ← Back to Dashboard
            </Button>
          </div>
        </div>
      </main>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Confirm Your Vote</DialogTitle>
            <DialogDescription>
              This action cannot be undone. Please confirm your selection.
            </DialogDescription>
          </DialogHeader>

          {selectedCandidateInfo && (
            <div className="p-4 rounded-lg bg-muted border border-border">
              <p className="text-sm text-muted-foreground mb-1">You are voting for:</p>
              <p className="font-display font-bold text-lg text-foreground">
                {selectedCandidateInfo.name}
              </p>
              <p className="text-sm text-primary">{selectedCandidateInfo.party}</p>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setShowConfirmation(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="accent"
              onClick={handleSubmitVote}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm Vote
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
