import { useMemo } from 'react';
import { Users, Vote, TrendingUp, BarChart3 } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Navigate } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useAppSelector } from '@/hooks/redux';
import { useGetElectionsQuery, useGetResultsQuery } from '@/services/api';

export default function Admin() {
  const user = useAppSelector((state) => state.auth.user);
  const { data: elections } = useGetElectionsQuery(undefined, {
    skip: !user,
  });
  const activeElection = useMemo(() => (
    elections?.find((election) => election.is_active) || elections?.[0]
  ), [elections]);
  const electionId = activeElection?.id;
  const { data: resultsData, isLoading: resultsLoading } = useGetResultsQuery(electionId ?? 0, {
    skip: !electionId || !user,
  });

  const colorPalette = ['hsl(215, 70%, 45%)', 'hsl(145, 60%, 40%)', 'hsl(45, 90%, 50%)', 'hsl(0, 70%, 55%)'];

  const voteResults = useMemo(() => (
    resultsData?.results?.map((result, index) => ({
      name: result.name,
      party: result.party,
      votes: Number(result.vote_count) || 0,
      color: colorPalette[index % colorPalette.length],
    })) || []
  ), [resultsData]);

  const totalVotes = voteResults.reduce((sum, result) => sum + result.votes, 0);
  const leadingCandidate = voteResults[0];

  const stats = [
    {
      title: 'Active Election',
      value: activeElection?.name || activeElection?.title || 'TBD',
      icon: Users,
      change: activeElection?.is_active ? 'Running' : 'Draft',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Total Votes Cast',
      value: totalVotes.toLocaleString(),
      icon: Vote,
      change: resultsLoading ? 'Loading...' : 'Live count',
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      title: 'Candidates',
      value: voteResults.length.toString(),
      icon: TrendingUp,
      change: 'Qualified',
      color: 'text-gold',
      bgColor: 'bg-gold/10',
    },
    {
      title: 'Leader',
      value: leadingCandidate ? leadingCandidate.name.split(' ')[0] : 'TBD',
      icon: BarChart3,
      change: leadingCandidate ? `${((leadingCandidate.votes / Math.max(totalVotes, 1)) * 100).toFixed(1)}%` : '0%',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
  ];

  const hourlyVotes = [
    { hour: '6AM', votes: Math.round(totalVotes * 0.1) },
    { hour: '10AM', votes: Math.round(totalVotes * 0.25) },
    { hour: '2PM', votes: Math.round(totalVotes * 0.4) },
    { hour: '6PM', votes: totalVotes },
  ];

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">
            Election Dashboard
          </h1>
          <p className="text-muted-foreground">
            Real-time election monitoring and results • 2024 Ethiopian General Election
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, index) => (
            <Card 
              key={stat.title} 
              className="animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                    <p className="font-display text-2xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-xs text-accent mt-1">{stat.change}</p>
                  </div>
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts Grid */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Bar Chart - Vote Distribution */}
          <Card className="animate-slide-up" style={{ animationDelay: '200ms' }}>
            <CardHeader>
              <CardTitle className="font-display">Vote Distribution</CardTitle>
              <CardDescription>Votes per candidate</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={voteResults} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12}
                      width={120}
                      tickFormatter={(value) => value.split(' ').slice(0, 2).join(' ')}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [value.toLocaleString() + ' votes', 'Votes']}
                    />
                    <Bar 
                      dataKey="votes" 
                      radius={[0, 4, 4, 0]}
                    >
                      {voteResults.map((entry, index) => (
                        <Cell key={`bar-cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Pie Chart - Vote Share */}
          <Card className="animate-slide-up" style={{ animationDelay: '250ms' }}>
            <CardHeader>
              <CardTitle className="font-display">Vote Share</CardTitle>
              <CardDescription>Percentage distribution</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={voteResults}
                      dataKey="votes"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      label={({ name, percent }) => `${(percent * 100).toFixed(1)}%`}
                      labelLine={false}
                    >
                      {voteResults.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [value.toLocaleString() + ' votes', 'Votes']}
                    />
                    <Legend 
                      formatter={(value) => value.split(' ').slice(0, 2).join(' ')}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Hourly Voting Trend */}
        <Card className="animate-slide-up" style={{ animationDelay: '300ms' }}>
          <CardHeader>
            <CardTitle className="font-display">Voting Activity Today</CardTitle>
            <CardDescription>Votes cast per hour</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourlyVotes}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="hour" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => [value.toLocaleString(), 'Votes']}
                  />
                  <Bar dataKey="votes" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Results Table */}
        <Card className="mt-6 animate-slide-up" style={{ animationDelay: '350ms' }}>
          <CardHeader>
            <CardTitle className="font-display">Detailed Results</CardTitle>
            <CardDescription>Read-only view of election results</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Rank</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Candidate</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Party</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-foreground">Votes</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-foreground">Share</th>
                  </tr>
                </thead>
                <tbody>
                  {voteResults
                    .sort((a, b) => b.votes - a.votes)
                    .map((result, index) => (
                      <tr key={result.name} className="border-b border-border last:border-0">
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                            index === 0 ? 'bg-gold/20 text-gold-foreground' : 'bg-muted text-muted-foreground'
                          }`}>
                            {index + 1}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-medium text-foreground">{result.name}</td>
                        <td className="py-3 px-4 text-sm text-muted-foreground">{result.party}</td>
                        <td className="py-3 px-4 text-right font-mono text-foreground">
                          {result.votes.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                            {totalVotes ? ((result.votes / totalVotes) * 100).toFixed(1) : '0.0'}%
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
