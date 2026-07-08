'use client';

import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { getInterviewStateLabel } from '@/lib/interviewStateLabels';

const variants = {
  idle: 'secondary',
  listening: 'outline',
  speaking: 'default',
  thinking: 'warning',
};

export default function AIStateIndicator({ state = 'idle', language = 'en', className }) {
  return (
    <motion.div
      key={state}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn('flex items-center gap-2', className)}
    >
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-40" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
      </span>
      <Badge variant={variants[state] || 'secondary'}>
        {getInterviewStateLabel(state, language)}
      </Badge>
    </motion.div>
  );
}
