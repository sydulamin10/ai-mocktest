'use client';

import { useEffect } from 'react';
import { Clock } from 'lucide-react';
import { formatDuration } from '@/lib/utils';
import { cn } from '@/lib/utils';

export default function InterviewTimer({ seconds, onTick, running = true, className }) {
  useEffect(() => {
    if (!running || !onTick) return undefined;
    const id = setInterval(onTick, 1000);
    return () => clearInterval(id);
  }, [running, onTick]);

  return (
    <div className={cn('flex items-center gap-2 rounded-xl glass px-3 py-1.5 text-sm font-mono', className)}>
      <Clock className="h-4 w-4 text-muted-foreground" />
      <span>{formatDuration(seconds)}</span>
    </div>
  );
}
