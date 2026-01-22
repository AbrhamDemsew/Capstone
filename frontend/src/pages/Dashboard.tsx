import { useEffect, useMemo } from 'react';
import { Calendar, Clock, Vote, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { useGetElectionsQuery, useGetVoterStatusQuery } from '@/services/api';
import { updateActiveElection, updateHasVoted } from '@/store/slices/authSlice';

export default function Dashboard() {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { data: elections, isLoading } = useGetElectionsQuery(undefined, {
    skip: !user,
  });
  const activeElection = useMemo(() => (
    elections?.find((election) => election.is_active) || elections?.[0]
  ), [elections]);

  const electionId = activeElection?.id;
  const { data: statusData } = useGetVoterStatusQuery(electionId ?? 0, {
    skip: !electionId || !user || user.role !== 'voter',
  });

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  useEffect(() => {
    if (statusData) {
      dispatch(updateHasVoted(statusData.hasVoted));
    }
  }, [statusData, dispatch]);

  useEffect(() => {
    if (electionId !== undefined) {
      dispatch(updateActiveElection(electionId));
    }
  }, [dispatch, electionId]);

  const electionName = activeElection?.name || activeElection?.title || 'Active Election';
  const electionDate = activeElection?.date || activeElection?.start_date;
  const electionTime = activeElection?.time || activeElection?.end_date;
  const statusLabel = activeElection?.is_active ? 'Active' : 'Upcoming';

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-8 animate-fade-in">
            <h1 className="font-display text-3xl font-bold text-foreground mb-2">
              Welcome, {user.name?.split(' ')[0] || 'Citizen'}!
            </h1>
            <p className="text-muted-foreground">
              Your secure voting dashboard
            </p>
          </div>

          {/* Election Info Card */}
          <div className="bg-card border border-border rounded-2xl shadow-card p-6 mb-6 animate-slide-up">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-primary/10">
                <Vote className="h-5 w-5 text-primary" />
              </div>
              <h2 className="font-display font-semibold text-lg text-foreground">
                Current Election
              </h2>
            </div>

            <div className="space-y-3">
              <h3 className="font-display font-bold text-xl text-foreground">
                {electionName}
              </h3>
              
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  {electionDate ? new Date(electionDate).toLocaleDateString() : 'Date TBD'}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  {electionTime ? new Date(electionTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Time TBD'}
                </div>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                {statusLabel}
              </div>
            </div>
          </div>

          {/* Voting Status Card */}
          <div 
            className={`rounded-2xl p-6 mb-6 animate-slide-up ${
              user.hasVoted 
                ? 'bg-accent/10 border-2 border-accent' 
                : 'bg-gold/10 border-2 border-gold'
            }`}
            style={{ animationDelay: '100ms' }}
          >
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-full ${user.hasVoted ? 'bg-accent/20' : 'bg-gold/20'}`}>
                {user.hasVoted ? (
                  <CheckCircle2 className="h-6 w-6 text-accent" />
                ) : (
                  <AlertCircle className="h-6 w-6 text-gold" />
                )}
              </div>
              <div className="flex-1">
                <h3 className={`font-display font-semibold text-lg ${user.hasVoted ? 'text-accent' : 'text-gold-foreground'}`}>
                  {user.hasVoted ? 'Vote Submitted' : 'Voting Pending'}
                </h3>
                <p className={`text-sm mt-1 ${user.hasVoted ? 'text-accent/80' : 'text-muted-foreground'}`}>
                  {user.hasVoted 
                    ? 'Thank you for participating in the democratic process. Your vote has been securely recorded.'
                    : 'You have not yet cast your vote. Click below to participate in the election.'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Vote Button */}
          <div className="animate-slide-up" style={{ animationDelay: '200ms' }}>
            <Button
              variant={user.hasVoted ? 'secondary' : 'hero'}
              size="xl"
              className="w-full"
              onClick={() => navigate('/vote')}
              disabled={user.hasVoted || !activeElection || isLoading}
            >
              {user.hasVoted ? (
                <>
                  <CheckCircle2 className="h-5 w-5" />
                  Already Voted
                </>
              ) : (
                <>
                  <Vote className="h-5 w-5" />
                  Cast Your Vote
                </>
              )}
            </Button>
            
            {user.hasVoted && (
              <p className="text-center text-sm text-muted-foreground mt-3">
                Each voter can vote only once in this election.
              </p>
            )}
          </div>

          {/* Security Notice */}
          <div className="mt-8 p-4 rounded-lg bg-muted border border-border animate-slide-up" style={{ animationDelay: '300ms' }}>
            <div className="flex items-start gap-3">
              <div className="p-1.5 rounded-md bg-primary/10">
                <Vote className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h4 className="font-medium text-sm text-foreground mb-1">Your vote is protected</h4>
                <p className="text-xs text-muted-foreground">
                  All votes are encrypted and stored securely. Your identity is verified but your vote remains anonymous.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
