'use client';

import React from 'react';
import {
  PiCheckCircleDuotone,
  PiEnvelopeDuotone,
  PiInfoDuotone,
  PiWarningCircleDuotone,
} from 'react-icons/pi';

/** Shared base input classes matching the Factual Technologies design system across public and admin forms. */
export function fieldControlClass(hasError = false): string {
  return [
    'rounded-xl bg-white border w-full text-sm sm:text-base text-slate-950 placeholder:text-slate-500',
    'transition-colors duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25 focus-visible:ring-offset-0',
    'disabled:cursor-not-allowed disabled:opacity-55 disabled:bg-slate-50',
    hasError
      ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
      : 'border-slate-200 hover:border-slate-300 focus:border-blue-600',
  ].join(' ');
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

/** Standardized single-line form field control across public contact, blog search, and admin auth pages. */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { hasError = false, className = '', ...props },
  ref
) {
  return (
    <input
      ref={ref}
      className={`${fieldControlClass(hasError)} min-h-[44px] px-4 py-2.5 ${className}`.trim()}
      {...props}
    />
  );
});

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

/** Standardized multi-line text area control matching Input focus, borders, and radius. */
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { hasError = false, className = '', ...props },
  ref
) {
  return (
    <textarea
      ref={ref}
      className={`${fieldControlClass(hasError)} px-4 py-3 leading-relaxed resize-none ${className}`.trim()}
      {...props}
    />
  );
});

export type FormAlertVariant = 'error' | 'success' | 'warning' | 'info';

export interface FormAlertProps {
  variant?: FormAlertVariant;
  title?: string;
  children?: React.ReactNode;
  className?: string;
}

const ALERT_STYLES: Record<
  FormAlertVariant,
  { wrap: string; iconWrap: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  error: {
    wrap: 'bg-rose-50 border-rose-200 text-rose-800',
    iconWrap: 'text-rose-600',
    Icon: PiWarningCircleDuotone,
  },
  success: {
    wrap: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    iconWrap: 'text-emerald-600',
    Icon: PiCheckCircleDuotone,
  },
  warning: {
    wrap: 'bg-amber-50 border-amber-200 text-amber-900',
    iconWrap: 'text-amber-700',
    Icon: PiEnvelopeDuotone,
  },
  info: {
    wrap: 'bg-slate-50 border-slate-200 text-slate-800',
    iconWrap: 'text-blue-600',
    Icon: PiInfoDuotone,
  },
};

/** Unified accessible alert box with Phosphor Duotone status icons. */
export function FormAlert({
  variant = 'info',
  title,
  children,
  className = '',
}: FormAlertProps) {
  const cfg = ALERT_STYLES[variant];
  const Icon = cfg.Icon;

  return (
    <div
      role={variant === 'error' || variant === 'warning' ? 'alert' : 'status'}
      className={`p-3.5 sm:p-4 rounded-xl border text-sm flex items-start gap-2.5 ${cfg.wrap} ${className}`.trim()}
    >
      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${cfg.iconWrap}`} aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-1">
        {title && <p className="font-semibold leading-snug">{title}</p>}
        <div className="leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
