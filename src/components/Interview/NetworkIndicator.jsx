'use client';

import { Wifi, WifiLow, WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';

const qualityMap = {
  excellent: { icon: Wifi, label: 'Excellent', color: 'text-success' },
  good: { icon: Wifi, label: 'Good', color: 'text-success' },
  fair: { icon: WifiLow, label: 'Fair', color: 'text-warning' },
  poor: { icon: WifiOff, label: 'Poor', color: 'text-destructive' },
};

export default function NetworkIndicator({ quality = 'excellent', className }) {
  const config = qualityMap[quality] || qualityMap.excellent;
  const Icon = config.icon;

  return (
    <div className={cn('flex items-center gap-2 text-xs', className)}>
      <Icon className={cn('h-4 w-4', config.color)} />
      <span className="text-muted-foreground">{config.label}</span>
    </div>
  );
}
