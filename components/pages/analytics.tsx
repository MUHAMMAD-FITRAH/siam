// @ts-nocheck
'use client';

import React from 'react';
import { I } from '@/components/icons';
import { Button, Card, CardHeader, CardBody, Badge, Input, Textarea, Toggle, Segmented, Stat, LiveDot, Sparkline, BarMicro, Progress, Skeleton, Kbd, Avatar, Modal, Empty, PageHeader, timeAgo, fmtTime, cx } from '@/components/ui/primitives';
import { useApp, ZONES, STAFF, HACCP_PRINCIPLES } from '@/store/app-store';

// ──────────────────────────────────────────────────────────────────────────
// page-analytics.jsx — Analytics with charts and breakdowns
// ──────────────────────────────────────────────────────────────────────────

function AreaChart({ data, width=720, height=220, color='oklch(0.66 0.17 160)', label='' }) {
  if (!data || !data.length) return null;
  const min = Math.min(...data) - 1;
  const max = Math.max(...data) + 1;
  const span = Math.max(0.0001, max - min);
  const stepX = (width - 24) / Math.max(1, data.length - 1);
  const pts = data.map((v, i) => [12 + i * stepX, height - ((v - min) / span) * (height - 40) - 20]);
  let d = '';
  pts.forEach(([x,y], i) => {
    if (i === 0) d += `M${x},${y}`;
    else { const [px,py] = pts[i-1]; const c1 = px + stepX*0.4, c2 = x - stepX*0.4; d += ` C${c1},${py} ${c2},${y} ${x},${y}`; }
  });
  const areaD = `${d} L${width-12},${height-2} L12,${height-2} Z`;
  // y gridlines (4)
  const lines = [0,1,2,3,4].map(i => i/4);
  const id = React.useId();
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="w-full">
      <defs>
        <linearGradient id={`ag-${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.32"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      {lines.map((l,i)=>(
        <line key={i} x1="12" x2={width-12} y1={20 + l*(height-40)} y2={20 + l*(height-40)}
          stroke="currentColor" strokeOpacity="0.08" strokeDasharray="2 4"/>
      ))}
      <path d={areaD} fill={`url(#ag-${id})`}/>
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      {/* axis labels */}
      <text x="12" y="14" fontSize="10" className="font-mono fill-ink-500" opacity="0.7">{max.toFixed(1)}</text>
      <text x="12" y={height-4} fontSize="10" className="font-mono fill-ink-500" opacity="0.7">{min.toFixed(1)}</text>
    </svg>
  );
}

function BarChart({ data, width=720, height=220, color='oklch(0.66 0.17 160)' }) {
  if (!data?.length) return null;
  const max = Math.max(...data.map(d=>d.value), 1);
  const bw = (width - 32) / data.length;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="w-full">
      {[0,0.25,0.5,0.75,1].map((l,i)=>(
        <line key={i} x1="20" x2={width-12} y1={20 + l*(height-50)} y2={20 + l*(height-50)}
          stroke="currentColor" strokeOpacity="0.08" strokeDasharray="2 4"/>
      ))}
      {data.map((d, i) => {
        const h = (d.value / max) * (height - 60);
        return (
          <g key={i}>
            <rect x={20 + i*bw + bw*0.18} y={height - 30 - h} width={bw*0.64} height={h} rx="4" fill={color} opacity={d.muted ? 0.4 : 0.95}/>
            <text x={20 + i*bw + bw/2} y={height-12} fontSize="10" className="fill-ink-500 font-mono" textAnchor="middle">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function PageAnalytics() {
  const series = useApp(s => s.scoreSeries);
  const [range, setRange] = React.useState('7d');

  // synthesize day-level data
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const violations = days.map((d,i)=>({ label:d, value: [3,2,4,1,5,2,3][i] }));
  const ccpHits = HACCP_PRINCIPLES.map((p,i)=>({ label: p.code, value: [142, 286, 98, 64, 47, 31, 158][i] }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Analytics"
        title="Patterns, trends and root causes"
        subtitle="A higher-altitude view of safety performance: how compliance moves, where deviations cluster, and what the AI thinks is causing them."
        actions={
          <>
            <Segmented options={[{value:'24h',label:'24h'},{value:'7d',label:'7d'},{value:'30d',label:'30d'}]} value={range} onChange={setRange}/>
            <Button variant="outline" icon={<I.Download size={14}/>}>Export</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Avg score" value="96.8" delta={1.4} tone="success" sub="vs last period"/>
        <Stat label="Violations" value="18" delta={-22.0} tone="success" sub="auto-resolved 14"/>
        <Stat label="MTTR" value="3m 12s" delta={-9.0} tone="success" sub="alert → fix"/>
        <Stat label="Audit readiness" value="98%" delta={2.1} tone="success" sub="docs signed"/>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <Card className="xl:col-span-8">
          <CardHeader title="Food safety score · trend" subtitle="Last 60 ticks · live" action={<LiveDot/>}/>
          <div className="px-3 pb-4 text-shield-500">
            <AreaChart data={series} height={240} color="oklch(0.66 0.17 160)"/>
          </div>
        </Card>

        <Card className="xl:col-span-4">
          <CardHeader title="Violation root causes" subtitle="AI-clustered, last 30 days"/>
          <CardBody>
            <div className="space-y-3">
              {[
                { label:'Door dwell anomalies', v:42, tone:'warn' },
                { label:'Probe drift / calibration', v:28, tone:'info' },
                { label:'PPE non-compliance', v:21, tone:'danger' },
                { label:'Sanitation timing', v:14, tone:'success' },
                { label:'Allergen changeover gap', v:9, tone:'neutral' },
              ].map(r => (
                <div key={r.label}>
                  <div className="flex items-center justify-between text-[12.5px]">
                    <div className="font-medium">{r.label}</div>
                    <div className="tabular-nums text-ink-500">{r.v}%</div>
                  </div>
                  <Progress value={r.v} tone={r.tone} className="mt-1.5"/>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <Card className="xl:col-span-7">
          <CardHeader title="Violations per day" subtitle="Last 7 days"/>
          <div className="px-3 pb-4 text-amber-500">
            <BarChart data={violations} color="oklch(0.78 0.16 80)"/>
          </div>
        </Card>
        <Card className="xl:col-span-5">
          <CardHeader title="CCP frequency mix" subtitle="Logged events per CCP"/>
          <div className="px-3 pb-4 text-info-500">
            <BarChart data={ccpHits} color="oklch(0.68 0.13 245)"/>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Insights generated by FS-Agent" subtitle="Plain-language interpretation of recent data"
          action={<Badge tone="success" dot>3 new</Badge>}/>
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { tone:'info', title:'Door dwell pattern', body:'Cold Storage A door cycles spike between 14:00–14:30; recommend staggering dispatch picks by 10 min to reduce temp recovery time.' },
              { tone:'warn', title:'Probe calibration drift', body:'Cook Zone probes are drifting 0.4°C/h on average. Schedule a re-cal within 24h to prevent CCP-3 false negatives.' },
              { tone:'success', title:'Voice adoption rising', body:'Voice-based logging adoption up 32% week-over-week — average entry time dropped from 41s to 14s.' },
            ].map((i,idx)=>(
              <div key={idx} className="surface-2 rounded-2xl p-4">
                <Badge tone={i.tone} dot>{i.title}</Badge>
                <p className="text-[12.5px] leading-relaxed mt-2 text-ink-700 dark:text-ink-200">{i.body}</p>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}



