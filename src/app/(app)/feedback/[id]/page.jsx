'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
} from 'recharts';
import PageHeader from '@/components/Common/PageHeader';
import ScoreRing from '@/components/feedback/ScoreRing';
import ScoreBar from '@/components/feedback/ScoreBar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import api from '@/services/api';

export default function FeedbackPage() {
  const params = useParams();
  const sessionId = params.id;
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.get(`/interviews/sessions/${sessionId}/`);
        setSession(data);
        const meta = data.metadata || {};
        if (meta.ai_feedback) {
          setFeedback(meta.ai_feedback);
        } else if (!data.final_score) {
          const gen = await api.post(`/interviews/sessions/${sessionId}/generate_feedback/`, {});
          setFeedback(gen.ai_feedback || gen.feedback);
          setSession((s) => ({ ...s, final_score: gen.final_score }));
        } else {
          const gen = await api.post(`/interviews/sessions/${sessionId}/generate_feedback/`, {});
          setFeedback(gen.ai_feedback || gen.feedback);
        }
      } catch (err) {
        setError(err.error || err.detail || 'Could not load feedback');
      } finally {
        setLoading(false);
      }
    };
    if (sessionId) load();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  if (error || !feedback) {
    return (
      <div>
        <PageHeader title="Feedback" description={error || 'No feedback available'} />
        <Button asChild><Link href="/dashboard">Back to dashboard</Link></Button>
      </div>
    );
  }

  const scores = feedback.scores || {};
  const overall = feedback.overall_score ?? session?.final_score ?? 0;
  const radarData = Object.entries(scores).map(([k, v]) => ({
    subject: k.replace('_', ' '),
    value: Number(v) * 10,
  }));

  const transcript = session?.questions || [];

  return (
    <div>
      <PageHeader
        title="Interview feedback"
        description="AI-generated from your session"
        action={
          <Button variant="ghost" asChild>
            <Link href="/dashboard"><ArrowLeft className="h-4 w-4" /> Dashboard</Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3 mb-8">
        <Card className="flex flex-col items-center justify-center p-8">
          <ScoreRing score={overall} label="Overall" size={140} />
          <Badge className="mt-4" variant="success">
            {(feedback.recommendation || 'MAYBE').replace('_', ' ')}
          </Badge>
        </Card>
        <Card className="lg:col-span-2 p-6">
          <CardTitle className="mb-4">Scores</CardTitle>
          {Object.entries(scores).map(([k, v]) => (
            <ScoreBar key={k} label={k.replace('_', ' ')} value={Number(v)} />
          ))}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        {radarData.length > 0 && (
          <Card className="p-6">
            <CardTitle className="mb-4">Radar</CardTitle>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                <Radar dataKey="value" stroke="hsl(262 83% 58%)" fill="hsl(262 83% 58%)" fillOpacity={0.35} />
              </RadarChart>
            </ResponsiveContainer>
          </Card>
        )}
        <Card className="p-6">
          <CardTitle className="mb-4 text-green-400">Strengths</CardTitle>
          <ul className="space-y-2 text-sm">
            {(feedback.strengths || []).map((s, i) => (
              <li key={i}>+ {s}</li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="p-6 mb-8">
        <CardTitle className="mb-4 text-yellow-400">Improve</CardTitle>
        <ul className="space-y-2 text-sm">
          {(feedback.weaknesses || []).map((w, i) => (
            <li key={i}>• {w}</li>
          ))}
        </ul>
      </Card>

      {transcript.length > 0 && (
        <Card className="p-6">
          <CardTitle className="mb-4">Transcript</CardTitle>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {transcript.map((q) => (
              <div key={q.id} className="rounded-xl bg-muted/50 p-3 text-sm">
                <p className="text-muted-foreground text-xs mb-1">Interviewer</p>
                <p>{q.text}</p>
                {q.answer && (
                  <>
                    <p className="text-muted-foreground text-xs mt-2 mb-1">You</p>
                    <p>{q.answer}</p>
                  </>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
