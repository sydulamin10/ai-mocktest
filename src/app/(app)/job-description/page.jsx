'use client';

import { useState, useEffect } from 'react';
import { Loader2, CheckCircle2, Trash2 } from 'lucide-react';
import PageHeader from '@/components/Common/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { InputField } from '@/components/ui/input';
import api from '@/services/api';
import { saveJdContext, getJdContext, clearJdContext } from '@/lib/interview-context';

export default function JobDescriptionPage() {
  const [title, setTitle] = useState('');
  const [jd, setJd] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [warning, setWarning] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [savedJdId, setSavedJdId] = useState(null);

  // Load last saved JD on mount — from backend first, fallback to localStorage
  useEffect(() => {
    api.get('/interviews/job-descriptions/')
      .then((data) => {
        const results = data.results || data;
        if (Array.isArray(results) && results.length > 0) {
          const latest = results[0]; // ordered by -created_at
          setTitle(latest.title || '');
          setJd(latest.content || '');
          setSavedJdId(latest.id);
          const summary = {
            seniority_level: latest.seniority_level || '—',
            required_skills: latest.extracted_skills || [],
          };
          setAnalysis(summary);
          saveJdContext({ analysis: latest, summary, title: latest.title, jd_id: latest.id });
        } else {
          // Fallback to localStorage
          const local = getJdContext();
          if (local.title) {
            setTitle(local.title);
            setAnalysis(local.summary || null);
          }
        }
      })
      .catch(() => {
        const local = getJdContext();
        if (local.title) {
          setTitle(local.title);
          setAnalysis(local.summary || null);
        }
      });
  }, []);

  const analyze = async () => {
    if (!jd.trim()) return;
    setLoading(true);
    setError(null);
    setWarning(null);
    try {
      // 1. Analyze the JD text and persist to DB (also sets active JD)
      const result = await api.post('/interviews/jd/analyze/', { title, content: jd });

      const savedId = result.jd_id || savedJdId;
      if (savedId) setSavedJdId(savedId);

      // Save to localStorage for quick access during interview setup
      saveJdContext({
        analysis: result.analysis,
        summary: result.summary,
        title,
        jd_id: savedId,
      });
      setAnalysis(result.summary);

      if (result.warning) {
        setWarning('OpenAI quota exceeded — basic extraction used. Add credits for full AI analysis.');
      }
    } catch (err) {
      setError(err.error || err.detail || 'Analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setTitle('');
    setJd('');
    setAnalysis(null);
    setError(null);
    setWarning(null);
    setSavedJdId(null);
    clearJdContext();
    if (savedJdId) {
      api.delete(`/interviews/job-descriptions/${savedJdId}/`).catch(() => {});
    }
  };

  return (
    <div>
      <PageHeader title="Job description" description="Paste the JD to align questions with the role" />
      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle>Target role</CardTitle>
          <CardDescription>Analyzed with GPT-4o · saved to your profile</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Saved JD banner */}
          {analysis && !jd && (
            <div className="flex items-center justify-between rounded-xl bg-success/10 border border-success/30 px-4 py-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <div>
                  <p className="text-sm font-medium text-success">JD saved: {title}</p>
                  <p className="text-xs text-muted-foreground">
                    {analysis.seniority_level} · {(analysis.required_skills || []).slice(0, 4).join(', ')}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={handleClear}>
                <Trash2 className="h-4 w-4 text-muted-foreground" />
              </Button>
            </div>
          )}

          <InputField
            label="Job title"
            placeholder="Senior Software Engineer"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="space-y-2">
            <label className="text-sm font-medium">Job description</label>
            <textarea
              className="flex min-h-[200px] w-full rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm focus-visible:ring-2 focus-visible:ring-accent"
              placeholder="Paste the full job description here…"
              value={jd}
              onChange={(e) => setJd(e.target.value)}
            />
          </div>

          {warning && (
            <p className="text-sm text-yellow-600 bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2">
              ⚠ {warning}
            </p>
          )}
          {error && <p className="text-sm text-destructive">{error}</p>}

          {/* Analysis result */}
          {analysis && jd && (
            <div className="rounded-xl bg-muted/50 p-4 text-sm space-y-2">
              <p className="font-medium">Analysis complete</p>
              <p><span className="text-muted-foreground">Seniority:</span> {analysis.seniority_level}</p>
              <p><span className="text-muted-foreground">Skills:</span> {(analysis.required_skills || []).join(', ')}</p>
            </div>
          )}

          <div className="flex gap-3">
            <Button onClick={analyze} disabled={loading || !jd.trim()}>
              {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Save & analyze
            </Button>
            <Button variant="outline" onClick={handleClear} disabled={!title && !jd && !analysis}>
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
