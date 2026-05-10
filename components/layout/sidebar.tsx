// @ts-nocheck
'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { I } from '@/components/icons';
import { Badge, Avatar, cx } from '@/components/ui/primitives';
import { FACILITIES, ROUTE_PATHS, useApp } from '@/store/app-store';

const PATH_TO_ROUTE = Object.fromEntries(Object.entries(ROUTE_PATHS).map(([key, value]) => [value, key]));

// ──────────────────────────────────────────────────────────────────────────
// sidebar.jsx — primary nav with connected routing
// ──────────────────────────────────────────────────────────────────────────

const NAV = [
  { id: 'dashboard',  label: 'Dashboard',       icon: I.Home,     hint: '⌘1' },
  { id: 'monitoring', label: 'AI Monitoring',   icon: I.Activity, hint: '⌘2' },
  { id: 'cctv',       label: 'CCTV Integration',icon: I.Cam,      hint: '⌘3' },
  { id: 'voice',      label: 'Voice Input Logs',icon: I.Mic,      hint: '⌘4' },
  { id: 'iot',        label: 'IoT Sensors',     icon: I.Sensor,   hint: '⌘5' },
  { id: 'analytics',  label: 'Analytics',       icon: I.Chart,    hint: '⌘6' },
  { id: 'reports',    label: 'HACCP Reports',   icon: I.Doc,      hint: '⌘7' },
  { id: 'settings',   label: 'Settings',        icon: I.Cog,      hint: '⌘8' },
];

function Brand() {
  return (
    <div className="flex items-center gap-2.5 px-3.5 h-14">
      <div className="relative h-8 w-8 rounded-xl bg-gradient-to-br from-shield-500 to-shield-700 flex items-center justify-center shadow-soft">
        <I.Shield size={16} stroke={2} className="text-ink-950"/>
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-shield-400 ring-2 ring-white dark:ring-ink-900"/>
      </div>
      <div className="leading-tight">
        <div className="text-[13.5px] font-semibold tracking-tight">FoodShield<span className="text-shield-600 dark:text-shield-400">.AI</span></div>
        <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-ink-500">HACCP · v3.2</div>
      </div>
    </div>
  );
}

function FacilityPicker() {
  const facility = useApp(s => s.facility);
  const setFacility = useApp.getState().setFacility;
  const [open, setOpen] = React.useState(false);
  return (
    <div className="px-3 relative">
      <button onClick={()=>setOpen(o=>!o)} className="w-full surface-2 rounded-2xl p-3 flex items-center gap-3 hover:bg-ink-100 dark:hover:bg-ink-800/80 transition focus-ring">
        <div className="h-9 w-9 rounded-xl bg-shield-500/10 dark:bg-shield-500/20 text-shield-700 dark:text-shield-300 flex items-center justify-center"><I.Globe size={16}/></div>
        <div className="min-w-0 flex-1 text-left">
          <div className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-ink-500">Facility</div>
          <div className="text-[13px] font-medium truncate">{facility}</div>
        </div>
        <I.ChevronD size={14} className="text-ink-400"/>
      </button>
      {open && (
        <div className="absolute left-3 right-3 top-full mt-1.5 surface rounded-2xl shadow-pop p-1 z-50 animate-slideUp">
          {FACILITIES.map(f => (
            <button key={f} onClick={()=>{ setFacility(f); setOpen(false); }}
              className={cx('w-full text-left px-3 py-2 rounded-xl text-[13px] flex items-center justify-between',
                facility === f ? 'bg-shield-500/10 text-shield-700 dark:text-shield-200' : 'hover:bg-ink-100 dark:hover:bg-ink-800/60')}>
              <span>{f}</span>
              {facility === f && <I.Check size={14}/>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function NavItem({ item, active, onClick, alertCount }) {
  const Icon = item.icon;
  return (
    <button onClick={onClick}
      className={cx(
        'group w-full flex items-center gap-3 px-3 h-10 rounded-2xl text-[13px] font-medium transition focus-ring relative',
        active
          ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900 shadow-soft'
          : 'text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-800/60 hover:text-ink-900 dark:hover:text-white'
      )}>
      <Icon size={16}/>
      <span className="flex-1 text-left">{item.label}</span>
      {alertCount > 0 && (
        <span className={cx('text-[10px] font-mono px-1.5 py-0.5 rounded-md',
          active ? 'bg-white/20' : 'bg-danger-500/15 text-danger-500 dark:text-danger-500')}>
          {alertCount}
        </span>
      )}
      <span className={cx('text-[10px] font-mono', active ? 'text-white/60 dark:text-ink-500' : 'text-ink-400 hidden group-hover:inline')}>{item.hint}</span>
    </button>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const route = PATH_TO_ROUTE[pathname] || 'dashboard';
  const open = useApp(s => s.sidebarOpen);
  const router = useRouter();
  const navigate = (id) => { useApp.getState().setSidebar(false); router.push(ROUTE_PATHS[id] || '/dashboard'); };
  const alerts = useApp(s => s.alerts);
  const openAlerts = alerts.filter(a => a.state === 'open').length;
  const counts = { monitoring: openAlerts, cctv: 1, voice: 0 };

  return (
    <>
      {/* mobile overlay */}
      {open && <div className="lg:hidden fixed inset-0 bg-ink-950/40 backdrop-blur-sm z-40" onClick={()=>useApp.getState().setSidebar(false)}/>}

      <aside className={cx(
        'fixed lg:sticky lg:top-0 inset-y-0 left-0 w-[268px] z-50 flex flex-col',
        'surface lg:bg-transparent lg:dark:bg-transparent lg:border-0',
        'border-r hairline h-screen',
        'transition-transform duration-300',
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        <Brand/>
        <div className="px-3.5"><div className="dotted-divider"/></div>

        <div className="mt-3"><FacilityPicker/></div>

        <div className="px-3 mt-4 mb-1.5 text-[10.5px] font-mono uppercase tracking-[0.18em] text-ink-500">Operations</div>
        <nav className="px-3 flex flex-col gap-1">
          {NAV.slice(0,7).map(item => (
            <NavItem key={item.id} item={item}
              active={route===item.id}
              onClick={()=>navigate(item.id)}
              alertCount={counts[item.id] || 0}/>
          ))}
        </nav>

        <div className="px-3 mt-5 mb-1.5 text-[10.5px] font-mono uppercase tracking-[0.18em] text-ink-500">System</div>
        <nav className="px-3 flex flex-col gap-1">
          {NAV.slice(7).map(item => (
            <NavItem key={item.id} item={item} active={route===item.id} onClick={()=>navigate(item.id)} alertCount={0}/>
          ))}
        </nav>

        <div className="mt-auto p-3">
          <div className="surface-2 rounded-2xl p-3.5">
            <div className="flex items-center gap-2 mb-2">
              <I.Sparkles size={14} className="text-shield-600 dark:text-shield-400"/>
              <div className="text-[12px] font-semibold">AI Co-pilot</div>
              <Badge tone="success" dot className="ml-auto">on</Badge>
            </div>
            <p className="text-[11.5px] text-ink-500 leading-relaxed">FS-Agent is reviewing 247 events / hr across 6 zones. Auto-flagging deviations.</p>
            <button className="mt-3 w-full h-8 rounded-xl bg-ink-900 text-white dark:bg-white dark:text-ink-900 text-[12px] font-medium hover:opacity-90 transition">
              Open agent
            </button>
          </div>
          <div className="flex items-center gap-2.5 px-2 mt-3">
            <Avatar name="Aroon Saetang" init="AS" size={28}/>
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-medium truncate">Aroon Saetang</div>
              <div className="text-[10.5px] text-ink-500 truncate">QA Lead · admin</div>
            </div>
            <button className="text-ink-400 hover:text-ink-900 dark:hover:text-white"><I.Logout size={14}/></button>
          </div>
        </div>
      </aside>
    </>
  );
}



