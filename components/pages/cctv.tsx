// @ts-nocheck
'use client';

import React from 'react';
import { I } from '@/components/icons';
import { Button, Card, CardHeader, CardBody, Badge, Input, Textarea, Toggle, Segmented, Stat, LiveDot, Sparkline, BarMicro, Progress, Skeleton, Kbd, Avatar, Modal, Empty, PageHeader, timeAgo, fmtTime, cx } from '@/components/ui/primitives';
import { useApp, ZONES, STAFF, HACCP_PRINCIPLES } from '@/store/app-store';

// ──────────────────────────────────────────────────────────────────────────
// page-cctv.jsx — CCTV Integration with AI vision overlays
// ──────────────────────────────────────────────────────────────────────────

function CCTVCanvas({ cam, big=false }) {
  // simulated CCTV view with synthetic SVG content + AI bounding boxes
  const status = cam.status;
  const offline = status === 'offline';
  const degraded = status === 'degraded';
  const tone = offline ? 'danger' : degraded ? 'warn' : 'success';
  const ratio = big ? 'aspect-[16/9]' : 'aspect-video';
  const seed = cam.id.charCodeAt(4) + cam.id.charCodeAt(5);

  return (
    <div className={cx('relative w-full overflow-hidden rounded-2xl grain', ratio)}>
      {/* background "video" */}
      <div className="absolute inset-0" style={{
        background: offline
          ? 'oklch(0.13 0.005 240)'
          : `linear-gradient(135deg, oklch(0.20 0.02 ${(seed*7)%360}) 0%, oklch(0.12 0.02 ${((seed*7)+90)%360}) 60%, oklch(0.08 0.005 240) 100%)`
      }}/>
      {/* synthetic shapes */}
      {!offline && (
        <svg className="absolute inset-0 w-full h-full opacity-90" viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id={`sc-${cam.id}`} x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="400" height="225" fill={`url(#sc-${cam.id})`}/>
          {/* "equipment" silhouettes */}
          <rect x="40" y="120" width="100" height="70" rx="6" fill="rgba(255,255,255,0.05)"/>
          <rect x="160" y="100" width="80" height="90" rx="4" fill="rgba(255,255,255,0.06)"/>
          <rect x="260" y="130" width="110" height="60" rx="6" fill="rgba(255,255,255,0.05)"/>
          {/* "people" blobs */}
          <ellipse cx="100" cy="80" rx="14" ry="18" fill="rgba(255,200,150,0.18)"/>
          <ellipse cx="100" cy="115" rx="22" ry="26" fill="rgba(180,210,255,0.12)"/>
          <ellipse cx="220" cy="70" rx="13" ry="16" fill="rgba(255,200,150,0.18)"/>
          <ellipse cx="220" cy="105" rx="20" ry="22" fill="rgba(200,255,210,0.10)"/>
        </svg>
      )}
      {/* AI bounding boxes */}
      {!offline && (
        <>
          <div className="absolute" style={{ left:'18%', top:'28%', width:'12%', height:'42%' }}>
            <div className="absolute inset-0 border-2 border-shield-500 rounded-md"/>
            <div className="absolute -top-5 left-0 text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-shield-500 text-ink-950 whitespace-nowrap">person · ppe ✓ {(cam.conf*100).toFixed(0)}%</div>
          </div>
          <div className="absolute" style={{ left:'50%', top:'24%', width:'12%', height:'46%' }}>
            <div className={cx('absolute inset-0 border-2 rounded-md',
              degraded ? 'border-amber-400' : 'border-shield-500')}/>
            <div className={cx('absolute -top-5 left-0 text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded text-ink-950 whitespace-nowrap',
              degraded ? 'bg-amber-400' : 'bg-shield-500')}>{degraded ? 'review · 71%' : 'person · 93%'}</div>
          </div>
        </>
      )}
      {offline && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-ink-500">
          <I.Cam size={28} className="opacity-40"/>
          <div className="mt-2 text-[11px] font-mono uppercase tracking-wider">signal lost</div>
        </div>
      )}
      {/* overlay HUD */}
      <div className="absolute top-2.5 left-2.5 flex items-center gap-2">
        <span className={cx('inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded-md backdrop-blur bg-black/40 text-[10px] font-mono uppercase tracking-wider')}>
          <span className={cx('h-1.5 w-1.5 rounded-full',
            tone==='success' && 'bg-shield-500 animate-pulseDot',
            tone==='warn' && 'bg-amber-400',
            tone==='danger' && 'bg-danger-500')}/>
          <span className="text-white">{status}</span>
        </span>
        <span className="px-1.5 py-0.5 rounded-md backdrop-blur bg-black/40 text-white text-[10px] font-mono">{cam.id}</span>
      </div>
      <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
        <span className="px-1.5 py-0.5 rounded-md backdrop-blur bg-black/40 text-white text-[10px] font-mono">{cam.fps}fps</span>
      </div>
      <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-end justify-between">
        <div>
          <div className="text-white text-[12.5px] font-semibold tracking-tight" style={{textShadow:'0 1px 2px rgba(0,0,0,0.6)'}}>{cam.zone}</div>
          <div className="text-white/80 text-[10.5px] font-mono uppercase tracking-wider">{cam.ai}</div>
        </div>
        <div className="text-white/80 text-[10.5px] font-mono">{new Date().toLocaleTimeString()}</div>
      </div>
    </div>
  );
}

export default function PageCCTV() {
  const cams = useApp(s => s.cameras);
  const toast = useApp.getState().toast;
  const [selected, setSelected] = React.useState(cams[0].id);
  const [grid, setGrid] = React.useState('3');
  const cam = cams.find(c => c.id === selected) || cams[0];

  const cols = grid === '2' ? 'grid-cols-1 lg:grid-cols-2' : grid==='3' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4';

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="CCTV Integration"
        title="AI Vision wall"
        subtitle="6 cameras streaming through FS-Vision v3.2 — PPE, cross-contamination and dwell-time detection running on-device."
        actions={
          <>
            <Segmented options={[{value:'2',label:'2×'},{value:'3',label:'3×'},{value:'4',label:'4×'}]} value={grid} onChange={setGrid}/>
            <Button variant="outline" icon={<I.Refresh size={14}/>}>Reconnect</Button>
            <Button variant="primary" icon={<I.Plus size={14}/>} onClick={()=>toast({tone:'info',title:'Add camera flow opened'})}>Add camera</Button>
          </>
        }
      />

      {/* Featured pane */}
      <Card>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4">
          <div className="lg:col-span-2">
            <CCTVCanvas cam={cam} big/>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500">Featured feed</div>
                <div className="text-[18px] font-semibold tracking-tight">{cam.zone}</div>
              </div>
              <Badge tone={cam.status==='live'?'success':cam.status==='degraded'?'warn':'danger'} dot>{cam.status}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              {[
                ['Camera ID', cam.id],
                ['Model', cam.model],
                ['Frames / sec', cam.fps],
                ['Inference', cam.ai],
                ['Confidence', `${(cam.conf*100).toFixed(0)}%`],
                ['Open alerts', cam.alerts],
              ].map(([k,v]) => (
                <div key={k} className="surface-2 rounded-2xl p-3">
                  <div className="text-[10.5px] font-mono uppercase tracking-wider text-ink-500">{k}</div>
                  <div className="text-[14px] font-semibold tabular-nums mt-0.5">{v}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 surface-2 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <I.Sparkles size={13} className="text-shield-600 dark:text-shield-400"/>
                <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500">Vision summary</div>
              </div>
              <p className="text-[12.5px] leading-relaxed">
                Last 5 min: 14 person-frames analyzed, 100% glove compliance, 1 hairnet adjustment flagged. Average dwell at chiller door 2.4s (target ≤ 4s).
              </p>
              <div className="flex gap-2 mt-3">
                <Button size="sm" variant="primary" icon={<I.Play size={12}/>}>Replay 30s</Button>
                <Button size="sm" variant="outline" icon={<I.Maximize size={12}/>}>Fullscreen</Button>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Camera grid */}
      <div className={cx('grid gap-4', cols)}>
        {cams.map(c => (
          <Card key={c.id} className="overflow-hidden cursor-pointer hover:ring-2 hover:ring-shield-500/30 transition" onClick={()=>setSelected(c.id)}>
            <div className="p-3">
              <CCTVCanvas cam={c}/>
            </div>
            <div className="px-4 pb-4 -mt-1">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold tracking-tight truncate">{c.zone}</div>
                  <div className="text-[10.5px] font-mono text-ink-500">{c.id} · {c.model}</div>
                </div>
                <Badge tone={c.status==='live'?'success':c.status==='degraded'?'warn':'danger'} dot>{c.status}</Badge>
              </div>
              <div className="flex items-center justify-between mt-3 text-[11.5px] text-ink-500">
                <div className="inline-flex items-center gap-1.5"><I.Sparkles size={11}/>{c.ai}</div>
                <div className="font-mono tabular-nums">{(c.conf*100).toFixed(0)}%</div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}



