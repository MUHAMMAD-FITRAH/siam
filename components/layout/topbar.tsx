// @ts-nocheck
'use client';

import React from 'react';
import { I } from '@/components/icons';
import { useApp } from '@/store/app-store';
import { Avatar, Badge, Empty, Kbd, cx, timeAgo } from '@/components/ui/primitives';

// ──────────────────────────────────────────────────────────────────────────
// topbar.jsx — page chrome: search, notifications, theme toggle, profile
// ──────────────────────────────────────────────────────────────────────────

function ThemeToggle() {
  const theme = useApp(s => s.theme);
  const setTheme = useApp.getState().setTheme;
  const toast = useApp.getState().toast;
  return (
    <button onClick={()=>{
      const next = theme === 'dark' ? 'light' : 'dark';
      setTheme(next);
      toast({ tone:'info', title: `Switched to ${next} mode` });
    }} className="h-9 w-9 rounded-2xl surface flex items-center justify-center text-ink-600 dark:text-ink-300 hover:text-ink-900 dark:hover:text-white transition">
      {theme === 'dark' ? <I.Sun size={15}/> : <I.Moon size={15}/>}
    </button>
  );
}

function NotificationsButton() {
  const alerts = useApp(s => s.alerts);
  const ack = useApp.getState().ackAlert;
  const resolve = useApp.getState().resolveAlert;
  const open = alerts.filter(a => a.state === 'open');
  const [pop, setPop] = React.useState(false);
  return (
    <div className="relative">
      <button onClick={()=>setPop(o=>!o)} className="h-9 w-9 rounded-2xl surface flex items-center justify-center text-ink-600 dark:text-ink-300 hover:text-ink-900 dark:hover:text-white relative">
        <I.Bell size={15}/>
        {open.length > 0 && <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-danger-500 text-white text-[9.5px] font-mono font-semibold flex items-center justify-center">{open.length}</span>}
      </button>
      {pop && (
        <>
          <div className="fixed inset-0 z-40" onClick={()=>setPop(false)}/>
          <div className="absolute right-0 top-full mt-2 w-[380px] surface rounded-2xl shadow-pop z-50 overflow-hidden animate-slideUp">
            <div className="px-4 py-3 border-b hairline flex items-center justify-between">
              <div className="text-[13px] font-semibold">Live alerts</div>
              <Badge tone={open.length ? 'danger' : 'success'} dot>{open.length} open</Badge>
            </div>
            <div className="max-h-[420px] overflow-auto">
              {alerts.length === 0 && <Empty icon={<I.Check size={18}/>} title="All clear" hint="No active alerts."/>}
              {alerts.map(a => {
                const tones = { high:'danger', medium:'warn', low:'info' };
                return (
                  <div key={a.id} className="px-4 py-3 border-b hairline last:border-0 flex gap-3">
                    <div className={cx('mt-0.5 h-7 w-7 shrink-0 rounded-xl flex items-center justify-center',
                      a.sev==='high' ? 'bg-danger-500/15 text-danger-500' : a.sev==='medium' ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-info-500/15 text-info-600')}>
                      <I.Alert size={13}/>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10.5px] font-mono text-ink-500">{a.id}</span>
                        <Badge tone={tones[a.sev]}>{a.ccp}</Badge>
                        <span className="text-[10.5px] text-ink-400 ml-auto">{timeAgo(a.ts)}</span>
                      </div>
                      <div className="text-[12.5px] mt-1 leading-snug">{a.msg}</div>
                      <div className="text-[11px] text-ink-500 mt-1">{a.zone}</div>
                      {a.state === 'open' && (
                        <div className="flex gap-1.5 mt-2">
                          <button onClick={()=>ack(a.id)} className="h-7 px-2.5 rounded-lg surface-2 text-[11.5px] font-medium hover:bg-ink-100 dark:hover:bg-ink-700">Acknowledge</button>
                          <button onClick={()=>resolve(a.id)} className="h-7 px-2.5 rounded-lg bg-shield-500 text-ink-950 text-[11.5px] font-medium">Resolve</button>
                        </div>
                      )}
                      {a.state !== 'open' && <Badge className="mt-2" tone={a.state==='resolved'?'success':'neutral'}>{a.state}</Badge>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function CommandSearch() {
  return (
    <div className="hidden md:flex items-center gap-2 h-9 px-3 rounded-2xl surface min-w-[280px]">
      <I.Search size={14} className="text-ink-400"/>
      <input placeholder="Search logs, sensors, CCPs…" className="bg-transparent outline-none text-[13px] flex-1 placeholder:text-ink-400"/>
      <Kbd>⌘K</Kbd>
    </div>
  );
}

export function Topbar() {
  const setSidebar = useApp.getState().setSidebar;
  const liveData = useApp(s => s.liveData);
  const setLive = useApp.getState().setLiveData;
  return (
    <div className="sticky top-0 z-30 backdrop-blur-xl bg-white/70 dark:bg-ink-950/60 border-b hairline">
      <div className="flex items-center gap-3 h-14 px-4 lg:px-6">
        <button onClick={()=>setSidebar(true)} className="lg:hidden h-9 w-9 surface rounded-2xl flex items-center justify-center"><I.Menu size={16}/></button>
        <CommandSearch/>
        <div className="flex-1"/>
        <button onClick={()=>setLive(!liveData)} className="hidden md:inline-flex items-center gap-2 h-9 px-3 rounded-2xl surface text-[12px] font-medium">
          <span className={cx('relative inline-flex h-2 w-2')}>
            <span className={cx('absolute inset-0 rounded-full opacity-60',
              liveData ? 'bg-shield-500 animate-ripple' : 'bg-ink-400')}/>
            <span className={cx('relative h-2 w-2 rounded-full', liveData ? 'bg-shield-500' : 'bg-ink-400')}/>
          </span>
          <span className="font-mono uppercase tracking-[0.14em] text-[10.5px] text-ink-500">{liveData ? 'live' : 'paused'}</span>
        </button>
        <NotificationsButton/>
        <ThemeToggle/>
        <button className="h-9 px-2.5 rounded-2xl surface flex items-center gap-2">
          <Avatar name="AS" size={22}/>
          <I.ChevronD size={12} className="text-ink-400"/>
        </button>
      </div>
    </div>
  );
}



