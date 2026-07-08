'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Loader2 } from 'lucide-react';
import VoiceWaveform from '@/components/Interview/VoiceWaveform';
import { cn } from '@/lib/utils';
import { getInterviewStateLabel } from '@/lib/interviewStateLabels';

const stateConfig = {
  idle: {
    ring: 'ring-border',
    bg: 'bg-muted/40',
    pulseBg: 'bg-muted/20',
    iconColor: 'text-muted-foreground',
    shadow: '',
    pulse: false,
  },
  listening: {
    ring: 'ring-blue-500',
    bg: 'bg-blue-500/15',
    pulseBg: 'bg-blue-500/25',
    iconColor: 'text-blue-400',
    shadow: 'shadow-lg shadow-blue-500/25',
    pulse: true,
  },
  speaking: {
    ring: 'ring-violet-500',
    bg: 'bg-violet-500/20',
    pulseBg: 'bg-violet-500/30',
    iconColor: 'text-violet-400',
    shadow: 'shadow-lg shadow-violet-500/35',
    pulse: true,
  },
  thinking: {
    ring: 'ring-amber-500',
    bg: 'bg-amber-500/15',
    pulseBg: 'bg-amber-500/25',
    iconColor: 'text-amber-400',
    shadow: 'shadow-lg shadow-amber-500/25',
    pulse: true,
  },
};

export default function AIAvatar({ state = 'idle', language = 'en', className }) {
  const config = stateConfig[state] || stateConfig.idle;
  const active = state === 'speaking' || state === 'listening';
  const label = getInterviewStateLabel(state, language);

  return (
    <div className={cn('flex flex-col items-center justify-center gap-4', className)}>
      <div className="relative">
        <AnimatePresence mode="wait">
          {config.pulse && (
            <motion.span
              key={`pulse-${state}`}
              className={cn('absolute inset-0 rounded-full', config.pulseBg)}
              initial={{ scale: 0.85, opacity: 0.7 }}
              animate={{ scale: 1.45, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
            />
          )}
        </AnimatePresence>
        <motion.div
          key={state}
          initial={{ scale: 0.95, opacity: 0.85 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.25 }}
          className={cn(
            'relative flex h-32 w-32 items-center justify-center rounded-full ring-4 transition-colors duration-300',
            config.ring,
            config.bg,
            config.shadow
          )}
        >
          <motion.div
            animate={
              state === 'speaking'
                ? { scale: [1, 1.06, 1] }
                : state === 'thinking'
                  ? { rotate: 360 }
                  : { scale: 1, rotate: 0 }
            }
            transition={
              state === 'speaking'
                ? { duration: 0.9, repeat: Infinity, ease: 'easeInOut' }
                : state === 'thinking'
                  ? { duration: 2.5, repeat: Infinity, ease: 'linear' }
                  : { duration: 0.2 }
            }
          >
            {state === 'thinking' ? (
              <Loader2 className={cn('h-14 w-14', config.iconColor)} />
            ) : (
              <Bot className={cn('h-14 w-14', config.iconColor)} />
            )}
          </motion.div>
        </motion.div>
      </div>
      <VoiceWaveform
        active={active}
        bars={12}
        className={state === 'speaking' ? '[&_span]:from-violet-500 [&_span]:to-purple-300' : ''}
      />
      <span
        className={cn(
          'text-xs font-medium tracking-wide transition-colors duration-300',
          state === 'speaking' && 'text-violet-400',
          state === 'listening' && 'text-blue-400',
          state === 'thinking' && 'text-amber-400',
          state === 'idle' && 'text-muted-foreground'
        )}
      >
        {label}
      </span>
    </div>
  );
}
