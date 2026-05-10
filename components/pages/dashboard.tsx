// @ts-nocheck
'use client';

import React from 'react';
import { I } from '@/components/icons';
import { Button, Card, CardHeader, CardBody, Badge, Input, Textarea, Toggle, Segmented, Stat, LiveDot, Sparkline, BarMicro, Progress, Skeleton, Kbd, Avatar, Modal, Empty, PageHeader, timeAgo, fmtTime, cx } from '@/components/ui/primitives';
import { useApp, ZONES, STAFF, HACCP_PRINCIPLES } from '@/store/app-store';

// ──────────────────────────────────────────────────────────────────────────
// page-dashboard.jsx
// ──────────────────────────────────────────────────────────────────────────

function ScoreRing({ value, size=170, stroke=12 }) {
  const v = Math.max(0, Math.min(100, value));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - v / 100);
  const tone = v >= 95 ? 'shield' : v >= 88 ? 'amber' : 'red';
  const stops = {
    shield: ['oklch(0.74 0.16 160)', 'oklch(0.58 0.16 160)'],
    amber:  ['oklch(0.86 0.12 80)',  'oklch(0.66 0.16 70)'],
    red:    ['oklch(0.74 0.18 25)',  'oklch(0.56 0.20 25)'],
  }[tone];
  const id = React.useId();
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={`sg-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={stops[0]}/>
            <stop offset="100%" stopColor={stops[1]}/>
          </linearGradient>
        </defs>
        <circle cx={size/2} cy={size/2} r={r} stroke="currentColor" strokeWidth={stroke} fill="none"
          className="text-ink-100 dark:text-ink-800"/>
        <circle cx={size/2} cy={size/2} r={r} stroke={`url(#sg-${id})`} strokeWidth={stroke} fill="none"
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(.2,.8,.2,1)' }}/>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-[44px] font-semibold tracking-tight tabular-nums leading-none">{v.toFixed(1)}</div>
        <div className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-ink-500 mt-1.5">Safety index</div>
      </div>
    </div>
  );
}

function ZonePulse({ zone, score, sensors, alerts }) {
  const tone = score >= 95 ? 'success' : score >= 88 ? 'warn' : 'danger';
  return (
    <div className="surface-2 rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <div className="text-[13px] font-semibold tracking-tight">{zone}</div>
        <Badge tone={tone} dot>{score.toFixed(0)}</Badge>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
        <div>
          <div className="text-ink-500 text-[10px] font-mono uppercase tracking-wider">Sensors</div>
          <div className="font-semibold mt-0.5 tabular-nums">{sensors}</div>
        </div>
        <div>
          <div className="text-ink-500 text-[10px] font-mono uppercase tracking-wider">Alerts</div>
          <div className="font-semibold mt-0.5 tabular-nums">{alerts}</div>
        </div>
        <div>
          <div className="text-ink-500 text-[10px] font-mono uppercase tracking-wider">Trend</div>
          <div className="text-shield-600 dark:text-shield-400">
            <Sparkline data={Array.from({length:14},()=>score + (Math.random()-0.5)*3)} width={50} height={16} stroke="currentColor" fill="currentColor"/>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PageDashboard() {
  const sensors = useApp(s => s.sensors);
  const alerts = useApp(s => s.alerts);
  const logs = useApp(s => s.logs);
  const cams = useApp(s => s.cameras);
  const score = useApp(s => s.scoreSeries[s.scoreSeries.length-1] ?? 96);
  const series = useApp(s => s.scoreSeries);
  const navigate = useApp.getState().navigate;
  const toast = useApp.getState().toast;

  const openAlerts = alerts.filter(a => a.state === 'open');
  const okSensors = sensors.filter(s => s.status === 'ok').length;
  const onlineCams = cams.filter(c => c.status === 'live').length;
  const violations24h = 3;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations · live"
        title="Food safety, monitored continuously"
        subtitle="A unified view of HACCP critical control points across the facility, fed by AI vision, voice, and IoT sensors."
        actions={
          <>
            <Button variant="outline" icon={<I.Cal size={14}/>}>Last 24h</Button>
            <Button variant="outline" icon={<I.Download size={14}/>}>Export</Button>
            <Button variant="primary" icon={<I.Sparkles size={14} stroke={2}/>} onClick={()=>{
              toast({ tone:'success', title:'AI brief generated', body:'Daily HACCP digest sent to QA leads.' });
            }}>AI brief</Button>
          </>
        }
      />

      {/* Hero score row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Score ring */}
        <Card className="xl:col-span-5 relative overflow-hidden">
          <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none"/>
          <div className="relative p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-ink-500">Realtime</div>
                <div className="text-[18px] font-semibold tracking-tight mt-1">Food Safety Score</div>
              </div>
              <LiveDot tone={score >= 95 ? 'success' : score >= 88 ? 'warn' : 'danger'}/>
            </div>
            <div className="mt-6 flex items-center gap-7">
              <ScoreRing value={score}/>
              <div className="flex-1 min-w-0">
                <div className="space-y-3">
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500">CCP compliance</div>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <div className="text-[20px] font-semibold tabular-nums">98.4<span className="text-[12px] text-ink-500">%</span></div>
                      <span className="text-[11px] text-shield-600 dark:text-shield-400">▲ 1.2</span>
                    </div>
                    <Progress value={98.4} tone="success" className="mt-1.5"/>
                  </div>
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500">PPE adherence</div>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <div className="text-[20px] font-semibold tabular-nums">94.1<span className="text-[12px] text-ink-500">%</span></div>
                      <span className="text-[11px] text-amber-600 dark:text-amber-400">▼ 0.6</span>
                    </div>
                    <Progress value={94.1} tone="warn" className="mt-1.5"/>
                  </div>
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500">Cold chain integrity</div>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <div className="text-[20px] font-semibold tabular-nums">99.7<span className="text-[12px] text-ink-500">%</span></div>
                      <span className="text-[11px] text-shield-600 dark:text-shield-400">▲ 0.3</span>
                    </div>
                    <Progress value={99.7} tone="success" className="mt-1.5"/>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6 -mx-6 px-6 pt-4 border-t hairline">
              <div className="flex items-center justify-between mb-2">
                <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-ink-500">60 min trend</div>
                <div className="text-[11px] text-ink-500 tabular-nums">{series[0].toFixed(1)} → {score.toFixed(1)}</div>
              </div>
              <div className="h-[68px] text-shield-500">
                <Sparkline data={series} width={520} height={68} stroke="currentColor" fill="currentColor"/>
              </div>
            </div>
          </div>
        </Card>

        {/* Stats column */}
        <div className="xl:col-span-7 grid grid-cols-2 sm:grid-cols-2 gap-4 content-start">
          <Stat label="Open alerts" value={openAlerts.length} delta={-12.5} tone="success" sub="vs yesterday"
            icon={<I.Alert size={14} className="text-danger-500"/>}/>
          <Stat label="Active sensors" value={`${okSensors}/${sensors.length}`} delta={0} tone="neutral" sub={`${sensors.length-okSensors} need review`}
            icon={<I.Sensor size={14} className="text-info-600"/>}/>
          <Stat label="CCTV online" value={`${onlineCams}/${cams.length}`} delta={2.4} tone="success" sub="AI vision active"
            icon={<I.Cam size={14} className="text-shield-600 dark:text-shield-400"/>}/>
          <Stat label="Logs today" value="1,284" delta={8.2} tone="success" sub="voice + manual"
            icon={<I.Mic size={14} className="text-info-600"/>}/>
          <Stat label="HACCP violations 24h" value={violations24h} delta={-25.0} tone="success" sub="all corrected"
            icon={<I.Shield size={14} className="text-shield-600 dark:text-shield-400"/>}/>
          <Stat label="Avg response time" value="2m 14s" delta={-8.0} tone="success" sub="alert → action"
            icon={<I.Bolt size={14} className="text-amber-500"/>}/>
        </div>
      </div>

      {/* Three-column row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Live alert feed */}
        <Card className="xl:col-span-5">
          <CardHeader title="AI alert feed" subtitle="Auto-classified by FS-Agent v3.2"
            action={<Badge tone="danger" dot>{openAlerts.length} open</Badge>}/>
          <div className="px-2 pb-2 max-h-[420px] overflow-auto">
            {alerts.map(a => {
              const ts = { high:'danger', medium:'warn', low:'info' };
              return (
                <div key={a.id} className="px-3 py-3 rounded-xl hover:bg-ink-100/50 dark:hover:bg-ink-800/40 transition flex gap-3 cursor-pointer"
                  onClick={()=>navigate('monitoring')}>
                  <div className={cx('mt-0.5 h-8 w-8 shrink-0 rounded-xl flex items-center justify-center',
                    a.sev==='high' ? 'bg-danger-500/12 text-danger-500'
                    : a.sev==='medium' ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    : 'bg-info-500/15 text-info-600')}>
                    <I.Alert size={14}/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10.5px] font-mono text-ink-500">{a.id}</span>
                      <Badge tone={ts[a.sev]}>{a.sev}</Badge>
                      <Badge tone="outline">{a.ccp}</Badge>
                      <span className="text-[10.5px] text-ink-400 ml-auto">{timeAgo(a.ts)}</span>
                    </div>
                    <div className="text-[12.5px] mt-1 leading-snug text-ink-800 dark:text-ink-100">{a.msg}</div>
                    <div className="text-[11px] text-ink-500 mt-1">{a.zone}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Zone heatmap */}
        <Card className="xl:col-span-7">
          <CardHeader title="Zone health" subtitle="Live status across all monitored zones"
            action={<Segmented options={[{value:'now',label:'Now'},{value:'4h',label:'4h'},{value:'24h',label:'24h'}]} value="now" onChange={()=>{}}/>}/>
          <CardBody>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { zone: 'Cold Storage A', score: 99 },
                { zone: 'Cold Storage B', score: 96 },
                { zone: 'Receiving',      score: 84 },
                { zone: 'Cook Zone',      score: 98 },
                { zone: 'Prep Line 1',    score: 92 },
                { zone: 'Pack Line',      score: 88 },
              ].map(z => <ZonePulse key={z.zone} zone={z.zone} score={z.score}
                sensors={sensors.filter(s=>s.zone===z.zone).length || 2}
                alerts={alerts.filter(a=>a.zone===z.zone && a.state==='open').length}/>)}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Recent logs row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <Card className="xl:col-span-7">
          <CardHeader title="Recent monitoring activity" subtitle="Voice, manual and automated CCP entries"
            action={<Button size="sm" variant="ghost" onClick={()=>navigate('voice')} icon={<I.Chevron size={12}/>}>Open logs</Button>}/>
          <div className="overflow-auto">
            <table className="w-full text-[12.5px]">
              <thead className="text-[10.5px] font-mono uppercase tracking-wider text-ink-500">
                <tr className="text-left">
                  <th className="px-5 py-2.5 font-medium">Log</th>
                  <th className="font-medium">CCP</th>
                  <th className="font-medium">Zone</th>
                  <th className="font-medium">Reading</th>
                  <th className="font-medium">By</th>
                  <th className="font-medium">When</th>
                  <th className="font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {logs.slice(0,6).map(l => (
                  <tr key={l.id} className="border-t hairline">
                    <td className="px-5 py-3 font-mono text-[11.5px] text-ink-500">{l.id}</td>
                    <td><Badge tone="outline">{l.ccp}</Badge></td>
                    <td className="text-ink-700 dark:text-ink-200">{l.zone}</td>
                    <td className="font-mono tabular-nums">{l.reading}</td>
                    <td className="flex items-center gap-1.5 py-3">
                      {l.kind === 'voice' && <I.Mic size={11} className="text-info-600"/>}
                      {l.kind === 'auto'  && <I.Cpu size={11} className="text-shield-600"/>}
                      {l.kind === 'manual'&& <I.Edit size={11} className="text-ink-500"/>}
                      <span className="text-ink-700 dark:text-ink-200">{l.user}</span>
                    </td>
                    <td className="text-ink-500">{timeAgo(l.ts)}</td>
                    <td><Badge tone={l.status==='pass'?'success':l.status==='warn'?'warn':'danger'} dot>{l.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader title="CCP compliance breakdown" subtitle="Across all 7 critical control points · 24h"
            action={<Badge tone="success" dot>healthy</Badge>}/>
          <CardBody>
            <div className="space-y-3">
              {HACCP_PRINCIPLES.map((p, i) => {
                const v = [99.6, 98.4, 97.1, 99.0, 96.7, 95.2, 99.8][i];
                const t = v >= 98 ? 'success' : v >= 95 ? 'warn' : 'danger';
                return (
                  <div key={p.code} className="flex items-center gap-4">
                    <div className="w-16 text-[11px] font-mono text-ink-500">{p.code}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-[12.5px]">
                        <div className="truncate font-medium">{p.name}</div>
                        <div className="tabular-nums text-ink-500">{v.toFixed(1)}%</div>
                      </div>
                      <Progress value={v} tone={t} className="mt-1.5"/>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}



