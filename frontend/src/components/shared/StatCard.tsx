import React from 'react';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  accent?: 'glacier' | 'ice' | 'teal' | 'green' | 'warn' | 'danger';
  badge?: string;
  className?: string;
}

const ACCENT_MAP = {
  glacier: { icon: 'text-[#38BDF8] bg-[#38BDF8]/12 border-[#38BDF8]/25', ring: 'border-[#38BDF8]/20' },
  ice: { icon: 'text-[#67E8F9] bg-[#67E8F9]/12 border-[#67E8F9]/25', ring: 'border-[#67E8F9]/20' },
  teal: { icon: 'text-[#14B8A6] bg-[#14B8A6]/12 border-[#14B8A6]/25', ring: 'border-[#14B8A6]/20' },
  green: { icon: 'text-[#34D399] bg-[#34D399]/12 border-[#34D399]/25', ring: 'border-[#34D399]/20' },
  warn: { icon: 'text-[#F59E0B] bg-[#F59E0B]/12 border-[#F59E0B]/25', ring: 'border-[#F59E0B]/25' },
  danger: { icon: 'text-[#EF4444] bg-[#EF4444]/12 border-[#EF4444]/25', ring: 'border-[#EF4444]/25' },
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  sublabel,
  icon: Icon,
  accent = 'glacier',
  badge,
  className,
}) => {
  const style = ACCENT_MAP[accent];
  return (
    <div className={cn('thadam-card thadam-card-hover p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl border', style.icon)}>
          <Icon className="h-5 w-5" />
        </div>
        {badge && (
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-[#A7B8C8]">
            {badge}
          </span>
        )}
      </div>
      <div className="mt-4">
        <p className="text-xs font-medium uppercase tracking-wider text-[#A7B8C8]">{label}</p>
        <p className="mt-1.5 text-2xl font-bold tracking-tight text-[#F8FAFC]">{value}</p>
        {sublabel && <p className="mt-1 text-xs text-[#A7B8C8]">{sublabel}</p>}
      </div>
    </div>
  );
};
