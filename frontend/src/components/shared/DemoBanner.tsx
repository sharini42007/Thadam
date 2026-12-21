import React from 'react';
import { Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DemoBannerProps {
  title?: string;
  text: string;
  tone?: 'info' | 'warning';
  className?: string;
}

export const DemoBanner: React.FC<DemoBannerProps> = ({
  title = 'Prototype Demonstration Mode',
  text,
  tone = 'info',
  className,
}) => {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-xl border px-4 py-3 text-xs leading-relaxed',
        tone === 'warning'
          ? 'border-amber-500/35 bg-amber-500/10 text-amber-100'
          : 'border-sky-400/25 bg-sky-500/10 text-sky-100',
        className
      )}
    >
      <Info
        className={cn(
          'mt-0.5 h-4 w-4 shrink-0',
          tone === 'warning' ? 'text-amber-300' : 'text-sky-300'
        )}
      />
      <div>
        <span className="font-semibold text-white">{title}: </span>
        <span className="text-[#D4E3F0]">{text}</span>
      </div>
    </div>
  );
};
