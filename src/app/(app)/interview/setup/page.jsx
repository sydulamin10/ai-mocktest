'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Code2, Users, Layers, Clock, Loader2, Globe } from 'lucide-react';
import PageHeader from '@/components/Common/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import api from '@/services/api';
import { getResumeContext, getJdContext, mapInterviewType } from '@/lib/interview-context';

const types = [
  { id: 'technical', label: 'Technical', icon: Code2, duration: '45 min', desc: 'Algorithms, coding, CS fundamentals' },
  { id: 'behavioral', label: 'Behavioral', icon: Users, duration: '35 min', desc: 'STAR stories, leadership, culture fit' },
  { id: 'system-design', label: 'System Design', icon: Layers, duration: '60 min', desc: 'Architecture, scale, trade-offs' },
];

const languages = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'bn', label: 'বাংলা', flag: '🇧🇩' },
];

export default function InterviewSetupPage() {
  const router = useRouter();
  const [selected, setSelected] = useState('technical');
  const [language, setLanguage] = useState('en');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const startInterview = async () => {
    setLoading(true);
    setError(null);
    try {
      const resumeCtx = getResumeContext();
      const jdCtx = getJdContext();
      const interview_type = mapInterviewType(selected);

      const session = await api.post('/interviews/sessions/', { interview_type });

      const initPayload = { language };
      if (resumeCtx && Object.keys(resumeCtx).length > 0) {
        initPayload.resume_data = resumeCtx;
      }
      if (jdCtx && Object.keys(jdCtx).length > 0) {
        initPayload.jd_data = jdCtx.analysis || jdCtx.summary || jdCtx;
      }
      if (jdCtx.jd_id) {
        initPayload.jd_id = jdCtx.jd_id;
      }

      // Initialize MUST succeed before we enter the interview room.
      // If CV or JD is missing the backend returns 400 — we show the error and stop.
      await api.post(`/interviews/sessions/${session.id}/initialize/`, initPayload);

      router.push(`/interview/${session.id}?type=${selected}&lang=${language}`);
    } catch (err) {
      // Surface the backend error message clearly
      const msg =
        err?.error ||
        err?.message ||
        err?.detail ||
        'Could not start the interview. Make sure your resume and a job description are saved in your profile.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader title="Interview setup" description="Choose your interview type and start when ready" />
      {error && <p className="mb-4 text-sm text-destructive">{error}</p>}

      {/* Interview type */}
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        {types.map((t) => (
          <button key={t.id} type="button" onClick={() => setSelected(t.id)} className="text-left">
            <Card className={cn('cursor-pointer transition-all h-full', selected === t.id && 'border-accent shadow-glow ring-1 ring-accent/30')}>
              <CardHeader>
                <t.icon className="h-8 w-8 text-accent mb-2" />
                <CardTitle>{t.label}</CardTitle>
                <CardDescription>{t.desc}</CardDescription>
              </CardHeader>
              <CardContent>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  {t.duration}
                </span>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      {/* Language selection */}
      <div className="mb-8">
        <p className="text-sm font-medium mb-3 flex items-center gap-2">
          <Globe className="h-4 w-4 text-accent" />
          Interview language
        </p>
        <div className="flex gap-3">
          {languages.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => setLanguage(lang.code)}
              className={cn(
                'flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all',
                language === lang.code
                  ? 'border-accent bg-accent/10 text-accent ring-1 ring-accent/30'
                  : 'border-border hover:border-accent/50'
              )}
            >
              <span className="text-lg">{lang.flag}</span>
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <Button size="lg" onClick={startInterview} disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
          Start interview
        </Button>
        <Button variant="outline" asChild>
          <Link href="/dashboard">Cancel</Link>
        </Button>
      </div>
    </div>
  );
}
