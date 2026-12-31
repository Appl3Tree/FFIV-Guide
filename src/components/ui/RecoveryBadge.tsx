import { AlertTriangle, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import type { RecoveryStatus } from '../../types/guide';

interface RecoveryBadgeProps {
  status: RecoveryStatus;
  compact?: boolean;
}

const RECOVERY_CONFIG: Record<
  RecoveryStatus,
  { label: string; shortLabel: string; hint: string; className: string }
> = {
  'permanent-missable': {
    label: 'Permanent Missable',
    shortLabel: 'Missable',
    hint: 'You can’t get this later if you miss it here.',
    className: 'recovery-missable',
  },
  'pre-moon-cutoff': {
    label: 'Pre-Moon Cutoff',
    shortLabel: 'Pre-Moon',
    hint: 'Finish this before using the Lunar Whale to travel to the Moon.',
    className: 'recovery-pre-moon',
  },
  revisitable: {
    label: 'Revisitable',
    shortLabel: 'Revisitable',
    hint: 'You can come back for this later.',
    className: 'recovery-revisitable',
  },
  '3d-psp-only': {
    label: '3D / PSP Only',
    shortLabel: '3D / PSP',
    hint: 'Exclusive to the 3D Remake or PSP Complete Collection and not part of Pixel Remaster.',
    className: 'recovery-3d-psp',
  },
};

export function RecoveryBadge({ status, compact = false }: RecoveryBadgeProps) {
  const cfg = RECOVERY_CONFIG[status];
  return (
    <span className={`ff4-pill ${cfg.className}`} title={cfg.hint}>
      {status === 'permanent-missable' && (
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      {status === 'pre-moon-cutoff' && (
        <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      {status === 'revisitable' && (
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      {status === '3d-psp-only' && (
        <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{compact ? cfg.shortLabel : cfg.label}</span>
    </span>
  );
}
