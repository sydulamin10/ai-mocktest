'use client';

import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export default function ScoreBar({ label, value, max = 10, className }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{value.toFixed(1)}</span>
      </div>
      <Progress value={pct} />
    </div>
  );
}
