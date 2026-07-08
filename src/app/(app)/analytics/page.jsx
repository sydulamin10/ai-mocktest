'use client';

import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import PageHeader from '@/components/Common/PageHeader';
import StatCard from '@/components/Common/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, Target, Loader2 } from 'lucide-react';
import api from '@/services/api';

const chartTooltipStyle = {
  contentStyle: {
    background: 'hsl(var(--card))',
    border: '1px solid hsl(var(--border))',
    borderRadius: '12px',
  },
};

export default function AnalyticsPage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/interviews/sessions/')
      .then((data) => setSessions(data.results || data || []))
      .finally(() => setLoading(false));
  }, []);

  const completed = sessions.filter((s) => s.final_score != null);
  const scores = completed.map((s) => s.final_score);
  const avg = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '—';

  const weeklyScores = completed.slice(-6).map((s, i) => ({
    week: `S${i + 1}`,
    score: s.final_score,
  }));

  const typeCounts = sessions.reduce((acc, s) => {
    const t = s.interview_type || 'other';
    acc[t] = (acc[t] || 0) + 1;
    return acc;
  }, {});

  const skills = Object.entries(typeCounts).map(([skill, count]) => ({
    skill: skill.replace('_', ' '),
    value: count * 10,
  }));

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Analytics" description="Track your progress from real interview sessions" />
      <div className="grid gap-4 sm:grid-cols-3 mb-8">
        <StatCard title="Avg score" value={avg} icon={Target} />
        <StatCard title="Sessions" value={String(sessions.length)} />
        <StatCard title="Completed" value={String(completed.length)} icon={TrendingUp} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Score trend</CardTitle></CardHeader>
          <CardContent>
            {weeklyScores.length === 0 ? (
              <p className="text-muted-foreground text-sm py-12 text-center">Complete interviews to see trends</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={weeklyScores}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis domain={[0, 10]} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip {...chartTooltipStyle} />
                  <Line type="monotone" dataKey="score" stroke="hsl(262 83% 58%)" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>By interview type</CardTitle></CardHeader>
          <CardContent>
            {skills.length === 0 ? (
              <p className="text-muted-foreground text-sm py-12 text-center">No session data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={skills} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis type="category" dataKey="skill" width={100} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip {...chartTooltipStyle} />
                  <Bar dataKey="value" fill="hsl(217 91% 60%)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
