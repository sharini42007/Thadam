import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { AlertSeverity, RiskCategory } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const REGIONS = [
  'All Regions',
  'Sikkim',
  'Uttarakhand',
  'Himachal Pradesh',
  'Ladakh',
] as const;

export function riskBadgeClass(category: RiskCategory | string): string {
  switch (category) {
    case 'Very High':
      return 'bg-red-500/15 text-red-300 border-red-500/40';
    case 'High':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/40';
    case 'Moderate':
      return 'bg-sky-500/15 text-sky-300 border-sky-500/40';
    default:
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40';
  }
}

export function riskHexColor(category: RiskCategory | string): string {
  switch (category) {
    case 'Very High':
      return '#EF4444';
    case 'High':
      return '#F59E0B';
    case 'Moderate':
      return '#38BDF8';
    default:
      return '#34D399';
  }
}

export function severityBadgeClass(severity: AlertSeverity | string): string {
  switch (severity) {
    case 'Critical':
      return 'bg-red-500/15 text-red-300 border-red-500/40';
    case 'Warning':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/40';
    case 'Advisory':
      return 'bg-sky-500/15 text-sky-300 border-sky-500/40';
    default:
      return 'bg-teal-500/15 text-teal-300 border-teal-500/40';
  }
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function downloadCSV(filename: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = String(row[h] ?? '').replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(',')
    ),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
