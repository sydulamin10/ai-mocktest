'use client';

import { useState, useEffect } from 'react';
import { Upload, FileText, CheckCircle2, Loader2, Trash2 } from 'lucide-react';
import PageHeader from '@/components/Common/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import api from '@/services/api';
import { saveResumeContext, getResumeContext, clearResumeContext } from '@/lib/interview-context';

export default function ResumePage() {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [warning, setWarning] = useState(null);
  const [parsed, setParsed] = useState(null);

  // Load saved resume on mount — first from backend, fallback to localStorage
  useEffect(() => {
    api.get('/accounts/resume/')
      .then((data) => {
        const resumeData = data.resume_data;
        if (resumeData && Object.keys(resumeData).length > 0) {
          setParsed(resumeData);
          saveResumeContext({ parsed_data: resumeData, summary: resumeData, skills: resumeData.skills });
        } else {
          const local = getResumeContext();
          const localData = local.parsed_data || local.summary;
          if (localData) setParsed(localData);
        }
      })
      .catch(() => {
        const local = getResumeContext();
        if (local.summary) setParsed(local.summary);
      });
  }, []);

  const parseResume = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setWarning(null);
    try {
      const form = new FormData();
      form.append('file', file);
      const result = await api.upload('/interviews/resume/upload_and_parse/', form);

      const contextData = {
        parsed_data: result.parsed_data,
        summary: result.summary,
        skills: result.skills,
      };

      // Save to localStorage immediately
      saveResumeContext(contextData);

      // Save to backend (persists across devices/sessions)
      await api.post('/accounts/resume/save/', { resume_data: contextData }).catch(() => {});

      setParsed(result.summary);

      if (result.warning) {
        setWarning(result.warning.includes('quota')
          ? 'OpenAI quota exceeded — basic extraction used. Add credits for full AI parsing.'
          : result.warning);
      }
    } catch (err) {
      setError(err.error || err.detail || 'Failed to parse resume.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setFile(null);
    setParsed(null);
    setError(null);
    setWarning(null);
    clearResumeContext();
    // Clear from backend too
    api.post('/accounts/resume/save/', { resume_data: {} }).catch(() => {});
  };

  return (
    <div>
      <PageHeader title="Resume" description="Upload your resume so AI can tailor interview questions" />
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Upload resume</CardTitle>
          <CardDescription>PDF only — parsed with OpenAI</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Saved resume banner */}
          {parsed && !file && (
            <div className="mb-4 flex items-center justify-between rounded-xl bg-success/10 border border-success/30 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-success">Resume saved</p>
                <p className="text-xs text-muted-foreground">{parsed.name} · {parsed.headline}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={handleClear}>
                <Trash2 className="h-4 w-4 text-muted-foreground" />
              </Button>
            </div>
          )}

          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const f = e.dataTransfer.files?.[0];
              if (f?.type === 'application/pdf') setFile(f);
            }}
            className={cn(
              'flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-12 transition-colors',
              dragging ? 'border-accent bg-accent/5' : 'border-border hover:border-accent/50'
            )}
          >
            {file ? (
              <>
                <CheckCircle2 className="h-12 w-12 text-success mb-4" />
                <p className="font-medium">{file.name}</p>
              </>
            ) : (
              <>
                <Upload className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="font-medium">Drag & drop your resume (PDF)</p>
                <p className="text-sm text-muted-foreground mt-1">or click below to select</p>
              </>
            )}
            <input
              type="file"
              accept=".pdf"
              className="mt-4 text-sm"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>

          {warning && (
            <p className="mt-3 text-sm text-yellow-600 bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2">
              ⚠ {warning}
            </p>
          )}
          {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

          {/* Parsed result */}
          {parsed && file && (
            <div className="mt-6 rounded-xl bg-muted/50 p-4 text-sm space-y-1">
              <p className="font-medium">{parsed.name}</p>
              <p className="text-muted-foreground">{parsed.headline}</p>
              {parsed.latest_company && (
                <p className="text-muted-foreground text-xs">Latest: {parsed.latest_company}</p>
              )}
              <p className="mt-2 text-xs">Skills: {(parsed.skills || []).slice(0, 10).join(', ')}</p>
            </div>
          )}

          <div className="mt-6 flex gap-3">
            <Button disabled={!file || loading} onClick={parseResume}>
              {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Parse resume
            </Button>
            <Button variant="outline" onClick={handleClear}>Clear</Button>
          </div>

          <div className="mt-8 flex items-start gap-3 rounded-xl bg-muted/50 p-4">
            <FileText className="h-5 w-5 text-accent shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground">
              Parsed data is saved to your profile and used to tailor interview questions.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
