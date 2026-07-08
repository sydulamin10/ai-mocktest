'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { User, Bot } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function TranscriptPanel({ messages = [], className }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className={cn('flex h-full flex-col glass rounded-2xl overflow-hidden', className)}>
      <div className="border-b border-border px-4 py-3">
        <h3 className="text-sm font-semibold">Live Transcript</h3>
        <p className="text-xs text-muted-foreground">Real-time conversation</p>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-8">
            Waiting for interview to start…
          </p>
        )}
        {messages.map((msg, i) => {
          const isAI = msg.role === 'interviewer' || msg.role === 'ai';
          return (
            <motion.div
              key={msg.id || i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn('flex gap-3', isAI ? '' : 'flex-row-reverse')}
            >
              <span
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                  isAI ? 'bg-primary/20 text-accent' : 'bg-muted text-foreground'
                )}
              >
                {isAI ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
              </span>
              <div
                className={cn(
                  'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm',
                  isAI ? 'bg-muted/80 rounded-tl-sm' : 'bg-primary/15 rounded-tr-sm',
                  msg.streaming && 'animate-pulse'
                )}
              >
                <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              </div>
            </motion.div>
          );
        })}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
