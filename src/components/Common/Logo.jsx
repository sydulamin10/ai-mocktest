'use client';

import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Logo({ className, showText = true, href = '/' }) {
  return (
    <Link href={href} className={cn('flex items-center gap-2 group', className)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 shadow-glow-sm transition-transform group-hover:scale-105">
        <Sparkles className="h-5 w-5 text-white" />
      </span>
      {showText && (
        <span className="font-semibold tracking-tight">
          Mock<span className="text-gradient">Interview</span>
        </span>
      )}
    </Link>
  );
}
