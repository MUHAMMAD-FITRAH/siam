// @ts-nocheck
'use client';

import React from 'react';
import { I } from '@/components/icons';
import { Button, Card, CardHeader, CardBody, Badge, Input, Textarea, Toggle, Segmented, Stat, LiveDot, Sparkline, BarMicro, Progress, Skeleton, Kbd, Avatar, Modal, Empty, PageHeader, timeAgo, fmtTime, cx } from '@/components/ui/primitives';
import { useApp, ZONES, STAFF, HACCP_PRINCIPLES } from '@/store/app-store';

// ──────────────────────────────────────────────────────────────────────────
// page-reports.jsx — HACCP Reports list + viewer
// ──────────────────────────────────────────────────────────────────────────

const REPORTS = [
  { id:'HR-2026-W19', title:'Weekly HACCP digest · Wk 19',           period:'May 04 — May 10', status:'signed',     score:97.4, signer:'Aroon Saetang', size:'2.1MB' },
  { id:'HR-2026-W18', title:'Weekly HACCP digest · Wk 18',           period:'Apr 27 — May 03', status:'signed',     score:96.1, signer:'Aroon Saetang', size:'2.0MB' },
  { id:'HR-2026-04',  title:'Monthly compliance · April 2026',       period:'Apr 01 — Apr 30', status:'signed',     score:96.8, signer:'Suchada W.',    size:'8.4MB' },
  { id:'HR-2026-INC-022', title:'Incident report · CCP-1 Receiving', period:'May 09',          status:'review',     score:null, signer:'—',             size:'1.2MB' },
  { id:'HR-2026-AUD-04',  title:'Internal audit · Sanitation',       period:'Apr 22',          status:'signed',     score:99.2, signer:'Niran T.',      size:'3.7MB' },
  { id:'HR-2026-W17', title:'Weekly HACCP digest · Wk 17',           period:'Apr 20 — Apr 26', status:'signed',     score:95.4, signer:'Aroon Saetang', size:'1.9MB' },
  { id:'HR-2026-INC-021', title:'Incident report · CCP-7 ATP swab',  period:'Apr 18',          status:'archived',   score:null, signer:'Kittisak R.',   size:'0.9MB' },
];

export default function PageReports() {
  const toast = useApp.getState().toast;
  const [selected, setSelected] = React.useState(REPORTS[0].id);
  const [statusFilter, setStatusFilter] = React.useState('all');
  const [generating, setGenerating] = React.useState(false);
  const r = REPORTS.find(x => x.id === selected) || REPORTS[0];

  const filtered = REPORTS.filter(x => statusFilter === 'all' || x.status === statusFilter);

  const generate = () => {
    setGenerating(true);
    setTimeout(()=>{ setGenerating(false); toast({tone:'success', title:'Report generated', body:'HR-2026-W20 ready for sign-off'}); }, 1600);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="HACCP Reports"
        title="Audit-ready, automatically"
        subtitle="Every monitoring event, voice log and sensor reading rolls into signed reports — ready for regulators, customers and internal review."
        actions={
          <>
            <Button variant="outline" icon={<I.Filter size={14}/>}>Filters</Button>
            <Button variant="primary" icon={generating ? <I.Refresh size={14} className="animate-spin"/> : <I.Sparkles size={14} stroke={2}/>}
              onClick={generate} disabled={generating}>
              {generating ? 'Generating…' : 'Generate weekly'}
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Reports YTD" value="142" sub="signed + sealed" icon={<I.Doc size={14}/>}/>
        <Stat label="Avg compliance" value="96.4%" delta={1.1} tone="success" sub="vs FY25"/>
        <Stat label="Pending sign-off" value="2" sub="QA review" icon={<I.Edit size={14}/>}/>
        <Stat label="Next audit" value="14d" sub="GHP renewal" icon={<I.Cal size={14}/>}/>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* List */}
        <Card className="xl:col-span-5">
          <div className="flex items-center justify-between p-4 border-b hairline">
            <div>
              <div className="text-[14px] font-semibold">All reports</div>
              <div className="text-[11.5px] text-ink-500">{filtered.length} of {REPORTS.length}</div>
            </div>
            <Segmented options={[
              {value:'all',label:'All'},
              {value:'signed',label:'Signed'},
              {value:'review',label:'Review'},
              {value:'archived',label:'Archive'},
            ]} value={statusFilter} onChange={setStatusFilter}/>
          </div>
          <div className="divide-y hairline max-h-[640px] overflow-auto">
            {filtered.map(rep => (
              <button key={rep.id} onClick={()=>setSelected(rep.id)}
                className={cx('w-full text-left px-5 py-3.5 flex items-start gap-3 transition',
                  selected === rep.id ? 'bg-shield-500/8 dark:bg-shield-500/10' : 'hover:bg-ink-100/50 dark:hover:bg-ink-800/40')}>
                <div className="mt-0.5 h-9 w-9 shrink-0 rounded-xl surface-2 flex items-center justify-center text-ink-500">
                  <I.Doc size={14}/>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10.5px] font-mono text-ink-500">{rep.id}</span>
                    <Badge tone={rep.status==='signed'?'success':rep.status==='review'?'warn':'neutral'} dot>{rep.status}</Badge>
                  </div>
                  <div className="text-[13px] font-semibold tracking-tight mt-1 truncate">{rep.title}</div>
                  <div className="text-[11px] text-ink-500 mt-0.5 flex items-center gap-2">
                    <span>{rep.period}</span><span>·</span><span>{rep.size}</span>
                  </div>
                </div>
                {rep.score && <div className="text-[12px] font-mono tabular-nums text-shield-600 dark:text-shield-400 self-center">{rep.score.toFixed(1)}</div>}
              </button>
            ))}
          </div>
        </Card>

        {/* Viewer */}
        <Card className="xl:col-span-7">
          <CardHeader title={r.title} subtitle={`${r.id} · ${r.period}`}
            action={
              <div className="flex gap-1.5">
                <Button size="sm" variant="ghost" icon={<I.Edit size={12}/>}>Edit</Button>
                <Button size="sm" variant="outline" icon={<I.Download size={12}/>} onClick={()=>toast({tone:'info',title:'Downloading PDF',body:r.id+'.pdf'})}>Download</Button>
                <Button size="sm" variant="primary" icon={<I.Send size={12}/>}>Send</Button>
              </div>
            }/>
          <CardBody>
            <div className="surface-2 rounded-2xl p-5 relative overflow-hidden">
              <div className="absolute right-4 top-4 h-12 w-12 rounded-full border-2 border-shield-500 flex items-center justify-center rotate-[-8deg]">
                <div className="text-shield-600 dark:text-shield-400 text-[9.5px] font-mono uppercase tracking-[0.18em] text-center leading-tight">SIGNED<br/>SEALED</div>
              </div>
              <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-ink-500">FoodShield AI · HACCP report</div>
              <div className="text-[20px] font-semibold tracking-tight mt-1">{r.title}</div>
              <div className="text-[12px] text-ink-500 mt-1">{r.period} · Bangkok DC-1</div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div>
                  <div className="text-[10.5px] font-mono uppercase tracking-wider text-ink-500">Compliance</div>
                  <div className="text-[24px] font-semibold tabular-nums mt-0.5">{r.score?.toFixed(1) || '—'}<span className="text-[12px] text-ink-500">%</span></div>
                </div>
                <div>
                  <div className="text-[10.5px] font-mono uppercase tracking-wider text-ink-500">Events logged</div>
                  <div className="text-[24px] font-semibold tabular-nums mt-0.5">8,412</div>
                </div>
                <div>
                  <div className="text-[10.5px] font-mono uppercase tracking-wider text-ink-500">Violations</div>
                  <div className="text-[24px] font-semibold tabular-nums mt-0.5">18</div>
                </div>
              </div>

              <div className="mt-5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-2">Executive summary</div>
                <p className="text-[13px] leading-relaxed text-ink-800 dark:text-ink-100">
                  Operations remained well within HACCP thresholds for the reporting period. The most notable trend was a 22% reduction in temperature-related deviations, driven by improved door-cycle discipline and the addition of two redundant probes in Cold Storage A. CCP-3 (cooking core temperature) showed brief probe drift on Apr 27 — re-calibrated within 4 hours, no product impacted.
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="surface rounded-xl p-3.5">
                  <div className="text-[10.5px] font-mono uppercase tracking-wider text-ink-500">Signed by</div>
                  <div className="text-[13px] font-semibold mt-1">{r.signer}</div>
                  <div className="text-[11px] text-ink-500">QA Lead · digital sign 0xA42…f12c</div>
                </div>
                <div className="surface rounded-xl p-3.5">
                  <div className="text-[10.5px] font-mono uppercase tracking-wider text-ink-500">Reviewed by</div>
                  <div className="text-[13px] font-semibold mt-1">FS-Agent v3.2</div>
                  <div className="text-[11px] text-ink-500">Auto-verified · ledger anchor #9182</div>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="surface-2 rounded-2xl p-4">
                <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-2">CCP scoreboard</div>
                <div className="space-y-2">
                  {HACCP_PRINCIPLES.slice(0,5).map((p,i)=>(
                    <div key={p.code} className="flex items-center gap-3">
                      <div className="text-[11px] font-mono w-14 text-ink-500">{p.code}</div>
                      <div className="flex-1 truncate text-[12.5px]">{p.name}</div>
                      <div className="text-[12px] tabular-nums text-shield-600 dark:text-shield-400">{[99.6,98.4,97.1,99.0,96.7][i].toFixed(1)}%</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="surface-2 rounded-2xl p-4">
                <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-2">Corrective actions</div>
                <ul className="space-y-2 text-[12.5px]">
                  <li className="flex gap-2"><I.Check size={13} className="text-shield-600 mt-0.5"/>Calibrated 4 cooking probes (CCP-3)</li>
                  <li className="flex gap-2"><I.Check size={13} className="text-shield-600 mt-0.5"/>Adjusted dispatch staggering window</li>
                  <li className="flex gap-2"><I.Check size={13} className="text-shield-600 mt-0.5"/>Replaced ATP swab kit (lot 8821)</li>
                  <li className="flex gap-2"><I.Check size={13} className="text-shield-600 mt-0.5"/>Re-trained 3 staff on glove changeover</li>
                </ul>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}



