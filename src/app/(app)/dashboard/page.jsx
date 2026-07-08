'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Mic, Loader2 } from 'lucide-react';
import PageHeader from '@/components/Common/PageHeader';
import StatCard from '@/components/Common/StatCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import useAppStore from '@/store/useAppStore';
import api from '@/services/api';

export default function DashboardPage() {
  const user = useAppStore((s) => s.user);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get('/interviews/sessions/')
      .then((data) => setSessions(data.results || data || []))
      .catch((err) => setError(err.detail || 'Sign in to view your interviews'))
      .finally(() => setLoading(false));
  }, []);

  const completed = sessions.filter((s) => s.ended_at || s.final_score != null);
  const scores = completed.map((s) => s.final_score).filter((n) => n != null);
  const avgScore = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '—';
  const bestScore = scores.length ? Math.max(...scores).toFixed(1) : '—';

  return (
    <div>
      <PageHeader
        title={`Welcome back${user?.name ? `, ${user.name}` : ''}`}
        description="Your interview prep command center"
        action={
          <Button asChild>
            <Link href="/interview/setup">
              <Mic className="h-4 w-4" />
              New interview
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard title="Avg score" value={avgScore} subtitle={scores.length ? 'Completed sessions' : 'No data yet'} />
        <StatCard title="Interviews" value={String(sessions.length)} subtitle="Total sessions" />
        <StatCard title="Completed" value={String(completed.length)} />
        <StatCard title="Best score" value={bestScore} />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Your interviews</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/analytics">Analytics</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {loading && (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-accent" />
            </div>
          )}
          {error && <p className="text-sm text-destructive py-4">{error}</p>}
          {!loading && !error && sessions.length === 0 && (
            <p className="text-muted-foreground py-8 text-center">
              No interviews yet. Upload resume and JD, then start your first session.
            </p>
          )}
          <div className="space-y-3">
            {sessions.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-border p-4 hover:bg-muted/30"
              >
                <div>
                  <p className="font-medium capitalize">{item.interview_type?.replace('_', ' ')}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.started_at ? new Date(item.started_at).toLocaleString() : '—'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {item.final_score != null && (
                    <span className="text-lg font-semibold text-accent">{Number(item.final_score).toFixed(1)}</span>
                  )}
                  <Badge variant={item.ended_at ? 'success' : 'warning'}>
                    {item.ended_at ? 'completed' : 'in progress'}
                  </Badge>
                  {item.ended_at ? (
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/feedback/${item.id}`}>Feedback</Link>
                    </Button>
                  ) : (
                    <Button size="sm" asChild>
                      <Link href={`/interview/${item.id}`}>Continue</Link>
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
