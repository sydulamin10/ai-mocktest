'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export default function StatCard({ title, value, subtitle, icon: Icon, trend, className }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={cn('overflow-hidden', className)}>
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{title}</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
              {subtitle && <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>}
              {trend && (
                <p className={cn('mt-2 text-xs font-medium', trend.positive ? 'text-success' : 'text-destructive')}>
                  {trend.label}
                </p>
              )}
            </div>
            {Icon && (
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-accent">
                <Icon className="h-5 w-5" />
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
