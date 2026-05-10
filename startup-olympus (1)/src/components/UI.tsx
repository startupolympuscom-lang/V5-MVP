import React from 'react';
import { cn } from '../lib/utils';
import { Award, Medal, Trophy, Crown } from 'lucide-react';

export const Badge = ({ children, className, variant = 'default' }: { children: React.ReactNode, className?: string, variant?: 'default' | 'success' | 'warning' | 'danger' }) => {
  const variants = {
    default: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300',
    success: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
    warning: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    danger: 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400'
  };
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium", variants[variant], className)}>
      {children}
    </span>
  );
};

export const UserBadgeIcon = ({ badge, isPending = false }: { badge?: string, isPending?: boolean }) => {
  if (!badge) return null;
  
  const badgeConfig: Record<string, { color: string, label: string, icon: any }> = {
    bronze: { 
      color: 'text-amber-700 bg-gradient-to-br from-amber-200 via-amber-100 to-amber-300 dark:from-amber-900/60 dark:via-amber-800/40 dark:to-amber-900/60 dark:text-amber-400 border border-amber-300 dark:border-amber-700/60 shadow-[0_0_10px_rgba(217,119,6,0.2)]', 
      label: 'Bronze',
      icon: Medal
    },
    silver: { 
      color: 'text-slate-700 bg-gradient-to-br from-slate-200 via-slate-100 to-slate-300 dark:from-slate-700 dark:via-slate-600 dark:to-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-500 shadow-[0_0_10px_rgba(148,163,184,0.3)]', 
      label: 'Silver',
      icon: Award
    },
    gold: { 
      color: 'text-yellow-700 bg-gradient-to-br from-yellow-200 via-yellow-100 to-yellow-400 dark:from-yellow-700/60 dark:via-yellow-600/40 dark:to-yellow-800/60 dark:text-yellow-300 border border-yellow-400 dark:border-yellow-500/60 shadow-[0_0_15px_rgba(234,179,8,0.4)]', 
      label: 'Gold',
      icon: Trophy
    },
    platinum: { 
      color: 'text-cyan-800 bg-gradient-to-br from-cyan-200 via-white to-cyan-300 dark:from-cyan-800/60 dark:via-cyan-600/40 dark:to-cyan-900/60 dark:text-cyan-200 border border-cyan-300 dark:border-cyan-500/60 shadow-[0_0_20px_rgba(6,182,212,0.5)]', 
      label: 'Platinum',
      icon: Crown
    }
  };

  const config = badgeConfig[badge.toLowerCase()];
  if (!config) return null;

  const Icon = config.icon;

  return (
    <span 
      title={`${config.label} Badge${isPending ? ' (Pending)' : ''}`} 
      className={cn(
        "inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 transition-transform hover:scale-110", 
        isPending ? "grayscale opacity-50 border-dashed" : config.color,
        isPending && config.color.replace(/bg-gradient-[^\s]+/, 'bg-slate-100 dark:bg-slate-800')
      )}
    >
      <Icon size={14} strokeWidth={2.5} className={cn(isPending ? "text-slate-400" : "", !isPending && badge.toLowerCase() === 'platinum' ? "drop-shadow-md" : "")} />
    </span>
  );
};

export const Button = ({ children, className, variant = 'primary', ...props }: any) => {
  const variants = {
    primary: 'bg-slate-900 text-brand-primary hover:bg-slate-800 shadow-lg shadow-slate-900/20',
    secondary: 'bg-white text-slate-900 border border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-white dark:border-slate-700 dark:hover:bg-slate-700',
    ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
    danger: 'bg-rose-500 text-white hover:bg-rose-600 shadow-lg shadow-rose-500/20'
  };
  return (
    <button 
      className={cn('modern-btn', variants[variant as keyof typeof variants], className)} 
      {...props}
    >
      {children}
    </button>
  );
};

export const Card = ({ children, className, ...props }: any) => (
  <div className={cn('modern-card p-6', className)} {...props}>
    {children}
  </div>
);

export const Input = ({ label, ...props }: any) => (
  <div className="space-y-1.5">
    {label && <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1">{label}</label>}
    <input 
      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary outline-none transition-all text-sm dark:text-white" 
      {...props} 
    />
  </div>
);

export const Select = ({ label, options, ...props }: any) => (
  <div className="space-y-1.5">
    {label && <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1">{label}</label>}
    <select 
      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary outline-none transition-all text-sm dark:text-white appearance-none" 
      {...props}
    >
      {options.map((opt: any, idx: number) => {
        const value = typeof opt === 'object' ? opt.value : opt;
        const label = typeof opt === 'object' ? opt.label : opt;
        return <option key={`${value}-${idx}`} value={value}>{label}</option>;
      })}
    </select>
  </div>
);
