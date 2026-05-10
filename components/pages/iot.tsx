// @ts-nocheck
'use client';

import React from 'react';
import { I } from '@/components/icons';
import { Button, Card, CardHeader, CardBody, Badge, Input, Textarea, Toggle, Segmented, Stat, LiveDot, Sparkline, BarMicro, Progress, Skeleton, Kbd, Avatar, Modal, Empty, PageHeader, timeAgo, fmtTime, cx } from '@/components/ui/primitives';
import { useApp, ZONES, STAFF, HACCP_PRINCIPLES } from '@/store/app-store';

// ──────────────────────────────────────────────────────────────────────────
// page-iot.jsx — IoT Sensors with realtime temp & humidity simulation
// ──────────────────────────────────────────────────────────────────────────

function SensorCard({ s, history, onSelect, selected }) {
  const tone = s.status === 'ok' ? 'success' : s.status === 'warn' ? 'warn' : 'danger';
  const isTemp = s.kind === 'temp';
  const Ico = isTemp ? I.Thermo : I.Drop;
  return (
    <button onClick={()=>onSelect(s.id)}
      className={cx('w-full text-left surface rounded-2xl shadow-soft p-4 transition relative overflow-hidden',
        selected ? 'ring-2 ring-shield-500/50' : 'hover:ring-1 hover:ring-ink-300 dark:hover:ring-ink-700')}>
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className={cx('h-7 w-7 rounded-xl flex items-center justify-center',
              isTemp ? 'bg-info-500/15 text-info-600' : 'bg-shield-500/15 text-shield-700 dark:text-shield-200')}>
              <Ico size={13}/>
            </div>
            <div className="text-[10.5px] font-mono text-ink-500">{s.id}</div>
          </div>
          <div className="text-[13.5px] font-semibold tracking-tight mt-2">{s.zone}</div>
        </div>
        <Badge tone={tone} dot>{s.status}</Badge>
      </div>

      <div className="flex items-baseline gap-1 mt-3">
        <div className="text-[26px] font-semibold tabular-nums tracking-tight">{s.value.toFixed(1)}</div>
        <div className="text-[12px] text-ink-500 font-mono">{s.unit}</div>
        <div className="ml-auto text-[10px] font-mono text-ink-500">target {s.target}{s.unit}</div>
      </div>

      <div className={cx('mt-1 h-[34px]',
        tone==='success' ? 'text-shield-500' : tone==='warn' ? 'text-amber-500' : 'text-danger-500')}>
        <Sparkline data={history || []} width={260} height={34} stroke="currentColor" fill="currentColor"/>
      </div>
      <div className="flex items-center justify-between mt-2 text-[10.5px] text-ink-500 font-mono">
        <span>range {s.range[0]}–{s.range[1]}{s.unit}</span>
        <span className="inline-flex items-center gap-1"><I.Wifi size={10}/>online</span>
      </div>
    </button>
  );
}

export default function PageIoT() {
  const sensors = useApp(s => s.sensors);
  const history = useApp(s => s.sensorHistory);
  const liveData = useApp(s => s.liveData);
  const setLive = useApp.getState().setLiveData;
  const toast = useApp.getState().toast;
  const [filter, setFilter] = React.useState('all');
  const [selected, setSelected] = React.useState(sensors[0].id);

  const sel = sensors.find(s => s.id === selected) || sensors[0];
  const hist = history[sel.id] || [];

  const filtered = sensors.filter(s => filter === 'all' || s.kind === filter);
  const okCount = sensors.filter(s => s.status === 'ok').length;
  const warnCount = sensors.filter(s => s.status === 'warn').length;
  const critCount = sensors.filter(s => s.status === 'crit').length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="IoT Sensors"
        title="Cold chain, telemetry-first"
        subtitle="Wireless temperature and humidity probes streaming to the FoodShield mesh — every reading written to an immutable HACCP ledger."
        actions={
          <>
            <Button variant="outline" icon={liveData ? <I.Pause size={13}/> : <I.Play size={13}/>}
              onClick={()=>{ setLive(!liveData); toast({tone:'info', title: liveData?'Live data paused':'Live data resumed'}); }}>
              {liveData ? 'Pause' : 'Resume'}
            </Button>
            <Button variant="primary" icon={<I.Plus size={14}/>}>Pair sensor</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Total sensors" value={sensors.length} sub="across 6 zones" icon={<I.Sensor size={14}/>}/>
        <Stat label="Healthy" value={okCount} tone="success" sub={`${((okCount/sensors.length)*100).toFixed(0)}%`} icon={<I.Check size={14} className="text-shield-600 dark:text-shield-400"/>}/>
        <Stat label="Warning" value={warnCount} tone="warn" sub="auto-monitored" icon={<I.Alert size={14} className="text-amber-500"/>}/>
        <Stat label="Critical" value={critCount} tone="danger" sub="paged on-call" icon={<I.Alert size={14} className="text-danger-500"/>}/>
      </div>

      {/* Detail + grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <Card className="xl:col-span-5">
          <CardHeader title={`${sel.zone} · ${sel.id}`}
            subtitle={sel.kind === 'temp' ? 'Temperature probe' : 'Humidity probe'}
            action={<Badge tone={sel.status==='ok'?'success':sel.status==='warn'?'warn':'danger'} dot>{sel.status}</Badge>}/>
          <CardBody>
            <div className="flex items-end gap-6">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500">Live value</div>
                <div className="text-[60px] leading-none font-semibold tabular-nums tracking-tight mt-1">{sel.value.toFixed(1)}<span className="text-[24px] text-ink-500 font-mono ml-1">{sel.unit}</span></div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="grid grid-cols-2 gap-2">
                  <div className="surface-2 rounded-2xl p-3">
                    <div className="text-[10.5px] font-mono uppercase tracking-wider text-ink-500">Target</div>
                    <div className="text-[15px] font-semibold tabular-nums">{sel.target}{sel.unit}</div>
                  </div>
                  <div className="surface-2 rounded-2xl p-3">
                    <div className="text-[10.5px] font-mono uppercase tracking-wider text-ink-500">Tolerance</div>
                    <div className="text-[15px] font-semibold tabular-nums">{sel.range[0]}–{sel.range[1]}{sel.unit}</div>
                  </div>
                  <div className="surface-2 rounded-2xl p-3">
                    <div className="text-[10.5px] font-mono uppercase tracking-wider text-ink-500">Battery</div>
                    <div className="text-[15px] font-semibold tabular-nums">94%</div>
                  </div>
                  <div className="surface-2 rounded-2xl p-3">
                    <div className="text-[10.5px] font-mono uppercase tracking-wider text-ink-500">Signal</div>
                    <div className="text-[15px] font-semibold inline-flex items-center gap-1.5"><I.Wifi size={13} className="text-shield-600"/>strong</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between mb-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500">Last 30 readings</div>
                <LiveDot/>
              </div>
              <div className={cx('h-[120px]',
                sel.status==='ok' ? 'text-shield-500' : sel.status==='warn' ? 'text-amber-500' : 'text-danger-500')}>
                <Sparkline data={hist} width={520} height={120} stroke="currentColor" fill="currentColor"/>
              </div>
            </div>

            <div className="mt-5 dotted-divider"/>

            <div className="mt-4">
              <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-2">AI guidance</div>
              <div className="flex gap-3 surface-2 rounded-2xl p-3.5">
                <I.Sparkles size={14} className="text-shield-600 dark:text-shield-400 mt-0.5"/>
                <p className="text-[12.5px] leading-relaxed">
                  {sel.status === 'ok'
                    ? `${sel.zone} is tracking the target with low variance. Probe drift is within calibration tolerance — no action needed.`
                    : `Reading is outside the comfort band. Consider verifying with a calibrated stick probe and reviewing door cycles in the last 30 minutes.`}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Grid of sensors */}
        <div className="xl:col-span-7">
          <div className="flex items-center justify-between mb-3">
            <div className="text-[14px] font-semibold">Sensor mesh</div>
            <Segmented options={[
              {value:'all', label:'All'},
              {value:'temp', label:'Temp'},
              {value:'humidity', label:'Humidity'},
            ]} value={filter} onChange={setFilter}/>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filtered.map(s => (
              <SensorCard key={s.id} s={s} history={history[s.id]}
                selected={selected===s.id} onSelect={setSelected}/>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}



