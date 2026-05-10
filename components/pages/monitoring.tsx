// @ts-nocheck
'use client';

import React from 'react';
import { I } from '@/components/icons';
import { Button, Card, CardHeader, CardBody, Badge, Input, Textarea, Toggle, Segmented, Stat, LiveDot, Sparkline, BarMicro, Progress, Skeleton, Kbd, Avatar, Modal, Empty, PageHeader, timeAgo, fmtTime, cx } from '@/components/ui/primitives';
import { useApp, ZONES, STAFF, HACCP_PRINCIPLES } from '@/store/app-store';

// ──────────────────────────────────────────────────────────────────────────
// page-monitoring.jsx — AI Monitoring (live event stream + agent activity)
// ──────────────────────────────────────────────────────────────────────────

const EVENT_KINDS = [
  { id:'vision',  label:'Vision',     icon:I.Cam,    tone:'info'    },
  { id:'voice',   label:'Voice',      icon:I.Mic,    tone:'success' },
  { id:'sensor',  label:'Sensor',     icon:I.Sensor, tone:'warn'    },
  { id:'agent',   label:'AI Agent',   icon:I.Sparkles, tone:'neutral' },
];

const seedStream = () => ([
  { id:'EV-9032', kind:'vision', sev:'high',   ccp:'CCP-7', zone:'Prep Line 1', conf:0.96, ts:Date.now()-12_000,  msg:'Detected: hand contact with raw-meat surface without glove change.', src:'CAM-02' },
  { id:'EV-9031', kind:'sensor', sev:'medium', ccp:'CCP-1', zone:'Receiving',   conf:1.00, ts:Date.now()-44_000,  msg:'Probe S-07 reading 6.1°C — exceeds 5°C limit on receiving dock.', src:'S-07' },
  { id:'EV-9030', kind:'voice',  sev:'low',    ccp:'CCP-2', zone:'Cold Storage A', conf:0.93, ts:Date.now()-91_000, msg:'Voice log accepted: "Cold storage A reading three point eight degrees".', src:'AS' },
  { id:'EV-9029', kind:'agent',  sev:'low',    ccp:'CCP-3', zone:'Cook Zone',   conf:0.88, ts:Date.now()-122_000, msg:'Pattern: cooking probe drift 0.4°C/h — recommend re-calibration within 24h.', src:'FS-Agent' },
  { id:'EV-9028', kind:'vision', sev:'low',    ccp:'CCP-6', zone:'Pack Line',   conf:0.87, ts:Date.now()-180_000, msg:'PPE compliance pass — 18/18 personnel observed.', src:'CAM-05' },
  { id:'EV-9027', kind:'voice',  sev:'low',    ccp:'CCP-4', zone:'Cook Zone',   conf:0.97, ts:Date.now()-225_000, msg:'Voice log accepted: "Hot hold steam table sixty-four degrees".', src:'MP' },
  { id:'EV-9026', kind:'sensor', sev:'low',    ccp:'CCP-2', zone:'Cold Storage B', conf:1.0, ts:Date.now()-260_000, msg:'Door cycle complete — temp recovery within 90s.', src:'S-02' },
  { id:'EV-9025', kind:'agent',  sev:'medium', ccp:'CCP-1', zone:'Receiving',   conf:0.91, ts:Date.now()-310_000, msg:'AI summary: dairy lot RX-8821 placed in 4°C cure-hold; next check 13:30.', src:'FS-Agent' },
  { id:'EV-9024', kind:'vision', sev:'medium', ccp:'CCP-7', zone:'Prep Line 2', conf:0.79, ts:Date.now()-380_000, msg:'Possible cross-contamination motion path — flagged for review.', src:'CAM-02' },
]);

export default function PageMonitoring() {
  const toast = useApp.getState().toast;
  const [stream, setStream] = React.useState(seedStream);
  const [filter, setFilter] = React.useState('all');
  const [sev, setSev] = React.useState('all');
  const [q, setQ] = React.useState('');

  // Live append
  React.useEffect(() => {
    const t = setInterval(() => {
      if (!useApp.getState().liveData) return;
      const kinds = ['vision','voice','sensor','agent'];
      const ks = kinds[Math.floor(Math.random()*kinds.length)];
      const samples = {
        vision: ['Glove + hairnet compliance pass — Cook Zone','Foreign object detection — none','Dwell time at chiller door 3.1s'],
        voice:  ['Voice log accepted: "Receiving truck arrived sixteen forty"','Voice log: "Sanitiser 200ppm at prep line one"'],
        sensor: ['Humidity 56% — within target band','Temp drift 0.2°C/min — under threshold'],
        agent:  ['Auto-summary: shift A close-out 92% complete','Recommendation: extend cooling check to 90 min'],
      };
      const conf = +(0.78 + Math.random()*0.2).toFixed(2);
      const ev = {
        id: 'EV-'+(9033 + stream.length),
        kind: ks,
        sev: Math.random() < 0.08 ? 'medium' : 'low',
        ccp: 'CCP-'+(1+Math.floor(Math.random()*7)),
        zone: ZONES[Math.floor(Math.random()*ZONES.length)],
        conf,
        ts: Date.now(),
        msg: samples[ks][Math.floor(Math.random()*samples[ks].length)],
        src: ks==='vision'?'CAM-0'+(1+Math.floor(Math.random()*5)) : ks==='sensor'?'S-0'+(1+Math.floor(Math.random()*9)) : ks==='voice'?STAFF[Math.floor(Math.random()*STAFF.length)].init : 'FS-Agent'
      };
      setStream((s) => [ev, ...s].slice(0, 40));
    }, 4500);
    return () => clearInterval(t);
  }, [stream.length]);

  const filtered = stream.filter(e =>
    (filter === 'all' || e.kind === filter) &&
    (sev === 'all' || e.sev === sev) &&
    (!q || (e.msg+e.id+e.zone+e.ccp).toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="AI Monitoring"
        title="Continuous food-safety event stream"
        subtitle="FS-Agent fuses CCTV, voice, and IoT inputs into a unified, classified event log. Every observation is scored, mapped to a CCP, and routed for action."
        actions={
          <>
            <Button variant="outline" icon={<I.Refresh size={14}/>} onClick={()=>{ setStream(seedStream()); toast({ tone:'info', title:'Stream refreshed' }); }}>Refresh</Button>
            <Button variant="primary" icon={<I.Sparkles size={14} stroke={2}/>}>Run AI sweep</Button>
          </>
        }
      />

      {/* KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Events / hr" value="247" delta={4.2} tone="success" sub="across 6 zones" icon={<I.Activity size={14}/>}/>
        <Stat label="Avg confidence" value="93.2%" delta={1.6} tone="success" sub="FS-Vision v3.2" icon={<I.Sparkles size={14}/>}/>
        <Stat label="Auto-resolved" value="184" delta={12.4} tone="success" sub="last 24h" icon={<I.Check size={14}/>}/>
        <Stat label="Escalated to QA" value="6" delta={-8.0} tone="success" sub="2 pending review" icon={<I.Alert size={14}/>}/>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Stream */}
        <Card className="xl:col-span-8">
          <div className="flex items-center justify-between p-4 border-b hairline">
            <div className="flex items-center gap-3">
              <div className="text-[14px] font-semibold">Live event stream</div>
              <LiveDot/>
            </div>
            <div className="flex items-center gap-2">
              <Input leading={<I.Search size={13} className="text-ink-400"/>} value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Filter…" className="h-8 w-[200px]"/>
              <Segmented options={[
                {value:'all', label:'All'},
                {value:'high', label:'High'},
                {value:'medium', label:'Med'},
                {value:'low', label:'Low'},
              ]} value={sev} onChange={setSev}/>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-4 py-3 border-b hairline overflow-x-auto no-scrollbar">
            <button onClick={()=>setFilter('all')} className={cx('h-7 px-3 rounded-xl text-[12px] font-medium', filter==='all' ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900' : 'surface-2 text-ink-700 dark:text-ink-300')}>All sources</button>
            {EVENT_KINDS.map(k => {
              const Ico = k.icon;
              return (
                <button key={k.id} onClick={()=>setFilter(k.id)} className={cx('h-7 px-3 rounded-xl text-[12px] font-medium inline-flex items-center gap-1.5',
                  filter===k.id ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900' : 'surface-2 text-ink-700 dark:text-ink-300')}>
                  <Ico size={12}/>{k.label}
                </button>
              );
            })}
          </div>

          <div className="max-h-[640px] overflow-auto divide-y hairline">
            {filtered.length === 0 && <Empty icon={<I.Search size={18}/>} title="No matching events" hint="Try a different filter or query."/>}
            {filtered.map(e => {
              const k = EVENT_KINDS.find(x => x.id === e.kind);
              const Ic = k.icon;
              const sevTone = e.sev==='high'?'danger':e.sev==='medium'?'warn':'info';
              return (
                <div key={e.id} className="flex gap-3 px-5 py-3.5 hover:bg-ink-100/50 dark:hover:bg-ink-800/40 transition group">
                  <div className={cx('mt-0.5 h-9 w-9 shrink-0 rounded-xl flex items-center justify-center',
                    k.tone==='info' ? 'bg-info-500/15 text-info-600' :
                    k.tone==='success' ? 'bg-shield-500/15 text-shield-700 dark:text-shield-200' :
                    k.tone==='warn' ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' :
                    'bg-ink-200 dark:bg-ink-700 text-ink-700 dark:text-ink-200')}>
                    <Ic size={14}/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-[10.5px] font-mono text-ink-500">
                      <span>{e.id}</span>
                      <span>·</span>
                      <span>{e.src}</span>
                      <span className="ml-auto">{fmtTime(e.ts)}</span>
                    </div>
                    <div className="text-[13px] mt-0.5 leading-snug">{e.msg}</div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                      <Badge tone="outline">{e.ccp}</Badge>
                      <Badge tone="neutral">{e.zone}</Badge>
                      <Badge tone={sevTone} dot>{e.sev}</Badge>
                      <span className="text-[10.5px] font-mono text-ink-500 ml-1">conf {(e.conf*100).toFixed(0)}%</span>
                    </div>
                  </div>
                  <div className="flex items-start opacity-0 group-hover:opacity-100 transition gap-1">
                    <button title="Acknowledge" onClick={()=>toast({tone:'success',title:'Event acknowledged',body:e.id})}
                      className="h-7 w-7 rounded-lg surface-2 flex items-center justify-center hover:bg-ink-200 dark:hover:bg-ink-700"><I.Check size={12}/></button>
                    <button title="Escalate" onClick={()=>toast({tone:'warn',title:'Escalated to QA Lead',body:e.id})}
                      className="h-7 w-7 rounded-lg surface-2 flex items-center justify-center hover:bg-ink-200 dark:hover:bg-ink-700"><I.Alert size={12}/></button>
                    <button title="Discard" onClick={()=>setStream(s=>s.filter(x=>x.id!==e.id))}
                      className="h-7 w-7 rounded-lg surface-2 flex items-center justify-center hover:bg-ink-200 dark:hover:bg-ink-700"><I.Trash size={12}/></button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Side: agent panel + insights */}
        <div className="xl:col-span-4 space-y-4">
          <Card>
            <CardHeader title="FS-Agent" subtitle="Autonomous HACCP co-pilot"
              action={<Badge tone="success" dot>active</Badge>}/>
            <CardBody>
              <div className="surface-2 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <I.Sparkles size={13} className="text-shield-600 dark:text-shield-400"/>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500">Most recent insight</div>
                </div>
                <p className="text-[13px] leading-relaxed">
                  "Receiving probe S-07 has trended 6.1°C for the last 11 minutes. Lot <span className="font-mono">RX-8821</span> moved to chiller-hold; suggest blocking dispatch until re-verified at 13:30."
                </p>
                <div className="flex gap-2 mt-3">
                  <Button size="sm" variant="primary" onClick={()=>toast({tone:'success',title:'Hold confirmed',body:'Lot RX-8821 placed on QA hold'})}>Approve</Button>
                  <Button size="sm" variant="outline">Refine</Button>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {[
                  { label:'Vision pipeline',  v: 'CAM-01..05 streaming · 30 fps · v3.2', tone:'success' },
                  { label:'Speech recognizer',v: 'th-TH + en-US · 96.4% WER inverse',  tone:'success' },
                  { label:'Sensor mesh',      v: '10/10 sensors · 1 warn',              tone:'warn' },
                  { label:'Edge inference',   v: 'NVIDIA Jetson · 84ms p95',            tone:'success' },
                ].map(r => (
                  <div key={r.label} className="flex items-center justify-between gap-2">
                    <div className="text-[12px] text-ink-500">{r.label}</div>
                    <Badge tone={r.tone} dot>{r.v}</Badge>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Detection mix" subtitle="Last 60 minutes"/>
            <CardBody>
              {[
                { k:'Vision', v: 134, tone:'info' },
                { k:'Sensor', v:  72, tone:'warn' },
                { k:'Voice',  v:  31, tone:'success' },
                { k:'Agent',  v:  10, tone:'neutral' },
              ].map(row => (
                <div key={row.k} className="flex items-center gap-3 py-2">
                  <div className="w-16 text-[12px] text-ink-500">{row.k}</div>
                  <div className="flex-1"><Progress value={(row.v/134)*100} tone={row.tone}/></div>
                  <div className="text-[12px] tabular-nums w-10 text-right text-ink-700 dark:text-ink-200">{row.v}</div>
                </div>
              ))}
              <div className="mt-3 dotted-divider"/>
              <div className="flex items-center justify-between mt-3 text-[12px]">
                <div className="text-ink-500">Avg latency (edge)</div>
                <div className="font-mono tabular-nums">84ms</div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}



