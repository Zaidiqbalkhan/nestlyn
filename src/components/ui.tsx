import type { ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../store';
import { initials, type LeadStatus } from '../lib';

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const cls = size === 'lg' ? 'h-16 w-16 text-lg' : size === 'sm' ? 'h-8 w-8 text-[11px]' : 'h-11 w-11 text-sm';
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full bg-navy-900 font-semibold tracking-wide text-brass-400 ring-1 ring-brass-500/50 ${cls}`}>
      {initials(name)}
    </span>
  );
}

const STATUS_STYLES: Record<LeadStatus, string> = {
  New: 'bg-brass-50 text-brass-700 ring-brass-500/40',
  Contacted: 'bg-navy-50 text-navy-700 ring-navy-100',
  'Visit Scheduled': 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Closed: 'bg-stone-100 text-stone-600 ring-stone-200',
};

export function StatusPill({ status }: { status: LeadStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}

export function Field({ label, error, children, className = '' }: { label: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[13px] font-semibold text-ink-soft">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
}

export const inputCls =
  'w-full rounded-lg border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-faint focus:border-brass-500 focus:outline-none focus:ring-2 focus:ring-brass-500/25';

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line-strong bg-paper px-6 py-14 text-center">
      <span className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-brass-50 text-brass-600 ring-1 ring-brass-100">
        {icon}
      </span>
      <h3 className="font-display text-xl font-semibold text-navy-900">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-50 flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4 sm:left-auto sm:right-5 sm:translate-x-0 sm:items-end">
      {toasts.map((t) => (
        <div key={t.id} className="toast-in pointer-events-auto flex w-full items-start gap-3 rounded-xl bg-navy-900 px-4 py-3 shadow-xl ring-1 ring-brass-500/40">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brass-400" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white">{t.title}</p>
            {t.body && <p className="truncate text-[13px] text-navy-100">{t.body}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}
