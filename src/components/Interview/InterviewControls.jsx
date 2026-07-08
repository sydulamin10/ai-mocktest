'use client';

import { Mic, MicOff, Video, VideoOff, PhoneOff, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function InterviewControls({
  isMuted,
  isCameraOn,
  isPaused,
  onToggleMute,
  onToggleCamera,
  onTogglePause,
  onEnd,
  className,
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-center gap-3 rounded-2xl glass border border-border px-6 py-4 shadow-soft',
        className
      )}
    >
      <Button
        variant={isMuted ? 'destructive' : 'secondary'}
        size="icon"
        onClick={onToggleMute}
        aria-label={isMuted ? 'Unmute' : 'Mute'}
        className="rounded-full"
      >
        {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
      </Button>
      <Button
        variant={!isCameraOn ? 'destructive' : 'secondary'}
        size="icon"
        onClick={onToggleCamera}
        aria-label={isCameraOn ? 'Turn off camera' : 'Turn on camera'}
        className="rounded-full"
      >
        {isCameraOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
      </Button>
      <Button
        variant="secondary"
        size="icon"
        onClick={onTogglePause}
        aria-label={isPaused ? 'Resume' : 'Pause'}
        className="rounded-full"
      >
        {isPaused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
      </Button>
      <Button
        variant="destructive"
        size="icon"
        onClick={onEnd}
        aria-label="End interview"
        className="rounded-full h-14 w-14"
      >
        <PhoneOff className="h-6 w-6" />
      </Button>
    </div>
  );
}
