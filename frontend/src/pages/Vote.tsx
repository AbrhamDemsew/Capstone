import { useEffect, useMemo, useState } from 'react';
import { User, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  useGetElectionCandidatesQuery,
  useGetElectionsQuery,
  useGetVoterStatusQuery,
  useCastVoteMutation,
} from '@/services/api';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { updateActiveElection, updateHasVoted } from '@/store/slices/authSlice';

export default function Vote() {
  const [selectedCandidate, setSelectedCandidate] = useState<number | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [serverError, setServerError] = useState('');
  const [castVote, { isLoading: isSubmitting }] = useCastVoteMutation();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const navigate = useNavigate();

  const { data: elections } = useGetElectionsQuery(undefined, {
    skip: !user,
  });
  const activeElection = useMemo(() => (
    elections?.find((election) => election.is_active) || elections?.[0]
  ), [elections]);
  const electionId = activeElection?.id;
  const { data: statusData } = useGetVoterStatusQuery(electionId ?? 0, {
    skip: !electionId || !user || user.role !== 'voter',
  });
  const { data: candidatesData, isLoading: candidatesLoading } = useGetElectionCandidatesQuery(electionId ?? 0, {
    skip: !electionId || !user,
  });

  useEffect(() => {
    if (statusData) {
      dispatch(updateHasVoted(statusData.hasVoted));
    }
  }, [dispatch, statusData]);

  useEffect(() => {
    if (electionId !== undefined) {
      dispatch(updateActiveElection(electionId));
    }
  }, [dispatch, electionId]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.hasVoted) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmitVote = async () => {
    if (!electionId || !selectedCandidate) return;
    setServerError('');
    try {
      const response = await castVote({ election_id: electionId, candidate_id: selectedCandidate }).unwrap();
      dispatch(updateHasVoted(true));
      navigate('/confirmation', { state: { candidate: response.candidate, election: activeElection } });
    } catch (error) {
      const message = (error as { data?: { message?: string } })?.data?.message || 'Unable to submit your vote. Please try again.';
      setServerError(message);
    }
  };

  const selectedCandidateInfo = candidatesData?.candidates.find((c) => c.id === selectedCandidate);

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
              {activeElection ? 'Select one candidate from the ballot below.' : 'No active election is available yet.'}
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
            {candidatesLoading && (
              <div className="text-sm text-muted-foreground">Loading candidates...</div>
            )}
            {!candidatesLoading && candidatesData?.candidates.map((candidate, index) => (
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
                  <div className="p-3 rounded-full bg-primary/10">
                    <User className="h-6 w-6 text-primary" />
                  </div>

                  {/* Info */}
                  <div className="flex-1">
                    <h3 className="font-display font-semibold text-lg text-foreground">
                      {candidate.party || 'Independent'}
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
            disabled={!selectedCandidate || !activeElection || candidatesLoading}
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

          {serverError && (
            <p className="text-sm text-destructive text-center mt-4">{serverError}</p>
          )}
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
            <Button variant="accent" onClick={handleSubmitVote} disabled={isSubmitting}>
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
