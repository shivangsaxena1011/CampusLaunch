import React from 'react';
import {
  Send,
  Eye,
  CheckCircle2,
  Award,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import { ApplicationStatus } from '../../types';

interface StatusBadgeProps {
  status: ApplicationStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const configs: Record<
    ApplicationStatus,
    { label: string; bg: string; text: string; border: string; icon: React.ElementType }
  > = {
    Submitted: {
      label: 'Submitted',
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      border: 'border-blue-200',
      icon: Send,
    },
    'Under Review': {
      label: 'Under Review',
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      border: 'border-amber-200',
      icon: Eye,
    },
    Shortlisted: {
      label: 'Shortlisted',
      bg: 'bg-purple-50',
      text: 'text-purple-700',
      border: 'border-purple-200',
      icon: Award,
    },
    Selected: {
      label: 'Selected & Offered',
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      border: 'border-emerald-200',
      icon: CheckCircle2,
    },
    Rejected: {
      label: 'Not Selected',
      bg: 'bg-slate-100',
      text: 'text-slate-600',
      border: 'border-slate-200',
      icon: XCircle,
    },
    Withdrawn: {
      label: 'Withdrawn',
      bg: 'bg-rose-50',
      text: 'text-rose-600',
      border: 'border-rose-200',
      icon: RotateCcw,
    },
  };

  const config = configs[status] || configs.Submitted;
  const Icon = config.icon;

  const isSmall = size === 'sm';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-bold rounded-lg border ${config.bg} ${config.text} ${config.border} ${
        isSmall ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Icon className={isSmall ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      <span>{config.label}</span>
    </span>
  );
};
