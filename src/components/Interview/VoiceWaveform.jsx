'use client';

import { cn } from '@/lib/utils';

export default function VoiceWaveform({ active = false, bars = 16, className }) {
  return (
    <div className={cn('flex h-8 items-end justify-center gap-0.5', className)} aria-hidden>
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className={cn(
            'w-1 rounded-full bg-gradient-to-t from-violet-600 to-blue-400 origin-bottom',
            active ? 'voice-bar-active' : 'h-1 opacity-40'
          )}
          style={active ? { animationDelay: `${i * 0.05}s` } : undefined}
        />
      ))}
    </div>
  );
}
