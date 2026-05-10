// @ts-nocheck
'use client';

import React from 'react';
import { I } from '@/components/icons';
import { useApp } from '@/store/app-store';

// ──────────────────────────────────────────────────────────────────────────
// ui.jsx — primitives: Button, Card, Badge, Input, Toggle, Tabs, Sparkline,
//          Dialog, Toaster, Skeleton, Live dot, KPI, Avatar, KBD, Progress
// ──────────────────────────────────────────────────────────────────────────

export const cx = (...xs) => xs.filter(Boolean).join(' ');

// ── Button ───────────────────────────────────────────────────────────────
export function Button({ variant = 'default', size = 'md', icon, children, className = '', ...rest }) {
  const base = 'inline-flex items-center justify-center gap-1.5 font-medium transition rounded-2xl focus-ring select-none whitespace-nowrap';
  const sizes = {
    sm: 'h-8 px-3 text-[12.5px]',
    md: 'h-10 px-4 text-[13.5px]',
    lg: 'h-11 px-5 text-sm',
    icon: 'h-9 w-9 p-0 text-[13px]',
  };
  const variants = {
    default: 'bg-ink-900 text-white hover:bg-ink-800 dark:bg-white dark:text-ink-900 dark:hover:bg-ink-100',
    primary: 'bg-shield-500 text-ink-950 hover:bg-shield-400 shadow-soft',
    ghost: 'hover:bg-ink-100 dark:hover:bg-ink-800/60 text-ink-800 dark:text-ink-100',
    outline: 'border border-ink-200 dark:border-ink-700 hover:bg-ink-100 dark:hover:bg-ink-800/60 text-ink-800 dark:text-ink-100',
    soft: 'bg-ink-100 dark:bg-ink-800/60 hover:bg-ink-200 dark:hover:bg-ink-700/60 text-ink-800 dark:text-ink-100',
    danger: 'bg-danger-500 text-white hover:bg-danger-600',
    subtle: 'text-ink-500 hover:text-ink-900 dark:hover:text-white',
  };
  return (
    <button className={cx(base, sizes[size], variants[variant], className)} {...rest}>
      {icon}<span>{children}</span>
    </button>
  );
}

// ── Card ─────────────────────────────────────────────────────────────────
export function Card({ className='', children, ...rest }) {
  return <div className={cx('surface rounded-2xl shadow-soft', className)} {...rest}>{children}</div>;
}
export function CardHeader({ title, subtitle, action, className='' }) {
  return (
    <div className={cx('flex items-start justify-between p-5 pb-3', className)}>
      <div className="min-w-0">
        <div className="text-[15px] font-semibold tracking-tight text-ink-900 dark:text-white truncate">{title}</div>
        {subtitle && <div className="text-[12.5px] text-ink-500 mt-0.5">{subtitle}</div>}
      </div>
      {action}
    </div>
  );
}
export function CardBody({ className='', children }) {
  return <div className={cx('px-5 pb-5', className)}>{children}</div>;
}

// ── Badge ────────────────────────────────────────────────────────────────
export function Badge({ tone = 'neutral', children, className='', dot=false }) {
  const tones = {
    neutral: 'bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-200',
    success: 'bg-shield-50 text-shield-700 dark:bg-shield-700/20 dark:text-shield-200',
    warn:    'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200',
    danger:  'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-200',
    info:    'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-200',
    outline: 'border hairline text-ink-700 dark:text-ink-200',
  };
  const dotColor = {
    neutral:'bg-ink-400', success:'bg-shield-500', warn:'bg-amber-500', danger:'bg-danger-500', info:'bg-info-500', outline:'bg-ink-400',
  }[tone];
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-tight', tones[tone], className)}>
      {dot && <span className={cx('h-1.5 w-1.5 rounded-full', dotColor, 'animate-pulseDot')}/>}
      {children}
    </span>
  );
}

// ── Input ────────────────────────────────────────────────────────────────
export function Input({ leading, className='', ...rest }) {
  return (
    <div className={cx('flex items-center gap-2 h-10 px-3 rounded-2xl surface focus-within:ring-2 focus-within:ring-shield-500/30 transition', className)}>
      {leading}
      <input className="bg-transparent outline-none text-[13.5px] flex-1 placeholder:text-ink-400 dark:placeholder:text-ink-500" {...rest}/>
    </div>
  );
}
export function Textarea({ className='', ...rest }) {
  return <textarea className={cx('w-full surface rounded-2xl p-3 text-[13.5px] outline-none focus:ring-2 focus:ring-shield-500/30 resize-none placeholder:text-ink-400', className)} {...rest}/>;
}

// ── Toggle ───────────────────────────────────────────────────────────────
export function Toggle({ checked, onChange, label, hint }) {
  return (
    <label className="flex items-start justify-between gap-4 cursor-pointer">
      <div className="min-w-0">
        {label && <div className="text-[13.5px] font-medium text-ink-900 dark:text-white">{label}</div>}
        {hint && <div className="text-[12px] text-ink-500 mt-0.5">{hint}</div>}
      </div>
      <button onClick={()=>onChange(!checked)} type="button"
        className={cx('relative h-6 w-10 rounded-full transition shrink-0',
          checked ? 'bg-shield-500' : 'bg-ink-200 dark:bg-ink-700')}>
        <span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition',
          checked ? 'left-[1.125rem]' : 'left-0.5')}/>
      </button>
    </label>
  );
}

// ── Segmented ────────────────────────────────────────────────────────────
export function Segmented({ options, value, onChange, className='' }) {
  return (
    <div className={cx('inline-flex items-center p-1 rounded-2xl surface-2 gap-0.5', className)}>
      {options.map(o => (
        <button key={o.value} onClick={()=>onChange(o.value)}
          className={cx('h-8 px-3 rounded-xl text-[12.5px] font-medium transition',
            value === o.value ? 'bg-white dark:bg-ink-900 text-ink-900 dark:text-white shadow-soft' : 'text-ink-500 hover:text-ink-900 dark:hover:text-white')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

// ── KPI Stat ─────────────────────────────────────────────────────────────
export function Stat({ label, value, delta, tone = 'neutral', sub, icon, big=false }) {
  const dTone = delta == null ? '' : delta >= 0 ? 'text-shield-600 dark:text-shield-400' : 'text-danger-500';
  return (
    <div className="rounded-2xl surface p-5 shadow-soft relative overflow-hidden">
      <div className="flex items-center justify-between text-ink-500">
        <div className="text-[11.5px] uppercase tracking-[0.14em] font-semibold">{label}</div>
        {icon}
      </div>
      <div className={cx('mt-3 font-semibold tracking-tight tabular-nums', big ? 'text-[44px] leading-none' : 'text-[28px]')}>{value}</div>
      <div className="mt-2 flex items-center gap-2 text-[12px]">
        {delta != null && (
          <span className={cx('inline-flex items-center gap-1 font-medium tabular-nums', dTone)}>
            {delta >= 0 ? <I.ArrowUp size={12}/> : <I.ArrowDown size={12}/>}
            {Math.abs(delta).toFixed(1)}%
          </span>
        )}
        {sub && <span className="text-ink-500">{sub}</span>}
      </div>
    </div>
  );
}

// ── Live dot ─────────────────────────────────────────────────────────────
export function LiveDot({ label='LIVE', tone='success' }) {
  const map = { success:'bg-shield-500', warn:'bg-amber-500', danger:'bg-danger-500', info:'bg-info-500' };
  return (
    <span className="inline-flex items-center gap-2 text-[10.5px] font-mono uppercase tracking-[0.18em] text-ink-500">
      <span className="relative inline-flex h-2 w-2">
        <span className={cx('absolute inset-0 rounded-full opacity-60', map[tone], 'animate-ripple')}/>
        <span className={cx('relative h-2 w-2 rounded-full', map[tone])}/>
      </span>
      {label}
    </span>
  );
}

// ── Sparkline ────────────────────────────────────────────────────────────
export function Sparkline({ data=[], width=160, height=40, stroke='currentColor', fill='none', smooth=true, area=true }) {
  if (!data.length) return null;
  const min = Math.min(...data), max = Math.max(...data);
  const span = Math.max(0.0001, max - min);
  const stepX = width / Math.max(1, data.length - 1);
  const pts = data.map((v, i) => [i * stepX, height - ((v - min) / span) * (height - 4) - 2]);
  let d = '';
  pts.forEach(([x,y], i) => {
    if (i === 0) d += `M${x},${y}`;
    else if (smooth) {
      const [px,py] = pts[i-1];
      const cx1 = px + stepX*0.4, cx2 = x - stepX*0.4;
      d += ` C${cx1},${py} ${cx2},${y} ${x},${y}`;
    } else d += ` L${x},${y}`;
  });
  const areaD = `${d} L${width},${height} L0,${height} Z`;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      {area && <path d={areaD} fill={fill} opacity="0.18"/>}
      <path d={d} fill="none" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round"/>
    </svg>
  );
}

// ── BarMicro ─────────────────────────────────────────────────────────────
export function BarMicro({ data, width=160, height=40, color='currentColor' }) {
  const max = Math.max(...data, 1);
  const bw = width / data.length;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {data.map((v,i) => {
        const h = (v/max) * (height-2);
        return <rect key={i} x={i*bw + 1} y={height-h} width={bw-2} height={h} rx="1.5" fill={color} opacity={0.65 + (i/data.length)*0.35}/>;
      })}
    </svg>
  );
}

// ── Progress ─────────────────────────────────────────────────────────────
export function Progress({ value=0, tone='success', className='' }) {
  const map = { success:'bg-shield-500', warn:'bg-amber-500', danger:'bg-danger-500', info:'bg-info-500', neutral:'bg-ink-700 dark:bg-white' };
  return (
    <div className={cx('h-1.5 w-full rounded-full bg-ink-100 dark:bg-ink-800 overflow-hidden', className)}>
      <div className={cx('h-full rounded-full transition-all duration-700', map[tone])} style={{ width: `${Math.max(0,Math.min(100,value))}%` }}/>
    </div>
  );
}

// ── Skeleton ─────────────────────────────────────────────────────────────
export function Skeleton({ className='h-4 w-full' }) {
  return <div className={cx('skel rounded-md', className)}/>;
}

// ── KBD ──────────────────────────────────────────────────────────────────
export function Kbd({ children }) {
  return <kbd className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1 rounded-md surface-2 text-[10.5px] font-mono text-ink-500">{children}</kbd>;
}

// ── Avatar ───────────────────────────────────────────────────────────────
export function Avatar({ name='?', init, size=28, tone='shield' }) {
  const initials = init || (name||'?').split(' ').map(s=>s[0]).slice(0,2).join('').toUpperCase();
  const tones = {
    shield: 'bg-shield-500/15 text-shield-700 dark:text-shield-200',
    info:   'bg-info-500/15 text-info-600 dark:text-info-500',
    warn:   'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    neutral:'bg-ink-200 dark:bg-ink-700 text-ink-800 dark:text-white',
  };
  return (
    <span className={cx('inline-flex items-center justify-center rounded-full font-semibold font-mono', tones[tone])}
      style={{ width: size, height: size, fontSize: size*0.42 }}>
      {initials}
    </span>
  );
}

// ── Toaster ──────────────────────────────────────────────────────────────
export function Toaster() {
  const toasts = useApp(s => s.toasts);
  const dismiss = useApp.getState().dismissToast;
  return (
    <div className="fixed bottom-5 right-5 z-[80] flex flex-col gap-2 w-[340px]">
      {toasts.map(t => {
        const tones = {
          info:    { ring:'ring-info-500/30',   icon:<I.Info size={14}/>,  bar:'bg-info-500'   },
          success: { ring:'ring-shield-500/30', icon:<I.Check size={14}/>, bar:'bg-shield-500' },
          warn:    { ring:'ring-amber-500/30',  icon:<I.Alert size={14}/>, bar:'bg-amber-500'  },
          danger:  { ring:'ring-danger-500/30', icon:<I.Alert size={14}/>, bar:'bg-danger-500' },
        }[t.tone] || { ring:'ring-ink-400/20', icon:<I.Info size={14}/>, bar:'bg-ink-700' };
        return (
          <div key={t.id} className={cx('surface rounded-2xl shadow-pop overflow-hidden ring-1', tones.ring, 'animate-slideIn')}>
            <div className="flex gap-3 p-3.5">
              <div className={cx('mt-0.5 h-7 w-7 rounded-xl flex items-center justify-center text-white', tones.bar)}>{tones.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold tracking-tight">{t.title}</div>
                {t.body && <div className="text-[12px] text-ink-500 mt-0.5 leading-relaxed">{t.body}</div>}
              </div>
              <button onClick={()=>dismiss(t.id)} className="text-ink-400 hover:text-ink-900 dark:hover:text-white"><I.X size={14}/></button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Modal ────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, footer, size='md' }) {
  if (!open) return null;
  const sizes = { sm:'max-w-md', md:'max-w-lg', lg:'max-w-2xl', xl:'max-w-3xl' };
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-ink-950/40 backdrop-blur-sm" onClick={onClose}>
      <div className={cx('surface rounded-3xl shadow-pop w-full', sizes[size], 'animate-slideUp')} onClick={(e)=>e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b hairline">
          <div className="text-[15px] font-semibold tracking-tight">{title}</div>
          <button onClick={onClose} className="text-ink-400 hover:text-ink-900 dark:hover:text-white"><I.X size={16}/></button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && <div className="px-5 py-3.5 border-t hairline flex items-center justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

// ── Empty ────────────────────────────────────────────────────────────────
export function Empty({ icon, title, hint, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6">
      <div className="h-12 w-12 rounded-2xl surface-2 flex items-center justify-center text-ink-500 mb-3">{icon}</div>
      <div className="text-[14px] font-semibold">{title}</div>
      {hint && <div className="text-[12.5px] text-ink-500 mt-1 max-w-[36ch]">{hint}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ── PageHeader ───────────────────────────────────────────────────────────
export function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pb-2">
      <div className="min-w-0">
        {eyebrow && <div className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-ink-500 mb-2">{eyebrow}</div>}
        <h1 className="text-[26px] md:text-[30px] font-semibold tracking-[-0.02em] text-ink-900 dark:text-white">{title}</h1>
        {subtitle && <p className="text-[13.5px] text-ink-500 mt-1.5 max-w-[60ch]">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}

// time helper
export function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return s + 's ago';
  if (s < 3600) return Math.floor(s/60) + 'm ago';
  if (s < 86400) return Math.floor(s/3600) + 'h ago';
  return Math.floor(s/86400) + 'd ago';
}
export function fmtTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}



