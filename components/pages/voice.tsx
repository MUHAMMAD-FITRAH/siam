// @ts-nocheck
'use client';

import React from 'react';
import { I } from '@/components/icons';
import { Button, Card, CardHeader, CardBody, Badge, Input, Textarea, Toggle, Segmented, Stat, LiveDot, Sparkline, BarMicro, Progress, Skeleton, Kbd, Avatar, Modal, Empty, PageHeader, timeAgo, fmtTime, cx } from '@/components/ui/primitives';
import { useApp, ZONES, STAFF, HACCP_PRINCIPLES } from '@/store/app-store';

// ──────────────────────────────────────────────────────────────────────────
// page-voice.jsx — Voice-based HACCP logging with edit/delete
// ──────────────────────────────────────────────────────────────────────────

const VOICE_TEMPLATES = [
  'Cold storage A, three point eight degrees, pre-shift check.',
  'Cook zone, chicken thigh, eighty-one degrees core, fifteen seconds.',
  'Receiving dock, dairy lot RX-eight-eight-two-one, six point one degrees, escalating.',
  'Hot hold, steam table, sixty-four degrees.',
  'Sanitiser at prep line one, two hundred ppm, ATP twenty-four RLU.',
  'Allergen changeover, prep line two, peanut to none, line cleared.',
];

function VoiceMeter({ active, level }) {
  // 24 bars driven by a level value 0..1
  const bars = 24;
  return (
    <div className="flex items-end justify-center gap-[3px] h-12 w-full">
      {Array.from({ length: bars }).map((_, i) => {
        const phase = (i / bars) * Math.PI * 2;
        const h = active ? (0.25 + Math.abs(Math.sin(phase + level*6)) * level) : 0.12;
        return <div key={i} className={cx('w-[4px] rounded-full', active ? 'bg-shield-500' : 'bg-ink-300 dark:bg-ink-700')}
          style={{ height: `${h*100}%`, transition: 'height 120ms ease-out' }}/>;
      })}
    </div>
  );
}

function EditLogModal({ log, onClose }) {
  const update = useApp.getState().updateLog;
  const toast = useApp.getState().toast;
  const [draft, setDraft] = React.useState(log || {});
  React.useEffect(() => {
    setDraft(log || {});
  }, [log]);
  if (!log) return null;
  return (
    <Modal open={!!log} onClose={onClose} title={`Edit ${log?.id}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={()=>{
            update(log.id, draft); toast({tone:'success', title:'Log updated', body:log.id}); onClose();
          }}>Save changes</Button>
        </>
      }>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-1">CCP</div>
            <select value={draft.ccp} onChange={(e)=>setDraft({...draft,ccp:e.target.value})}
              className="w-full surface rounded-2xl h-10 px-3 text-[13px]">
              {HACCP_PRINCIPLES.map(p=><option key={p.code} value={p.code}>{p.code} — {p.name}</option>)}
            </select>
          </label>
          <label className="block">
            <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-1">Zone</div>
            <select value={draft.zone} onChange={(e)=>setDraft({...draft,zone:e.target.value})}
              className="w-full surface rounded-2xl h-10 px-3 text-[13px]">
              {ZONES.map(z=><option key={z}>{z}</option>)}
            </select>
          </label>
          <label className="block">
            <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-1">Reading</div>
            <Input value={draft.reading||''} onChange={(e)=>setDraft({...draft,reading:e.target.value})}/>
          </label>
          <label className="block">
            <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-1">Status</div>
            <select value={draft.status} onChange={(e)=>setDraft({...draft,status:e.target.value})}
              className="w-full surface rounded-2xl h-10 px-3 text-[13px]">
              <option value="pass">pass</option><option value="warn">warn</option><option value="fail">fail</option>
            </select>
          </label>
        </div>
        <label className="block">
          <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-1">Note</div>
          <Textarea rows={3} value={draft.note||''} onChange={(e)=>setDraft({...draft,note:e.target.value})}/>
        </label>
      </div>
    </Modal>
  );
}

export default function PageVoice() {
  const logs = useApp(s => s.logs);
  const addLog = useApp.getState().addLog;
  const deleteLog = useApp.getState().deleteLog;
  const toast = useApp.getState().toast;
  const [recording, setRecording] = React.useState(false);
  const [transcript, setTranscript] = React.useState('');
  const [committing, setCommitting] = React.useState(false);
  const [filterKind, setFilterKind] = React.useState('all');
  const [editLog, setEditLog] = React.useState(null);
  const [level, setLevel] = React.useState(0.4);
  const [recTime, setRecTime] = React.useState(0);

  // simulate live transcription while recording
  React.useEffect(() => {
    if (!recording) return;
    setRecTime(0);
    const timer = setInterval(() => setRecTime(t => t+1), 1000);
    const tmpl = VOICE_TEMPLATES[Math.floor(Math.random()*VOICE_TEMPLATES.length)];
    let i = 0;
    setTranscript('');
    const tick = setInterval(() => {
      i = Math.min(tmpl.length, i + 2 + Math.floor(Math.random()*4));
      setTranscript(tmpl.slice(0, i));
      setLevel(0.3 + Math.random()*0.7);
      if (i >= tmpl.length) clearInterval(tick);
    }, 90);
    return () => { clearInterval(tick); clearInterval(timer); };
  }, [recording]);

  const stopAndCommit = () => {
    if (!transcript) { setRecording(false); return; }
    setRecording(false);
    setCommitting(true);
    setTimeout(() => {
      // naive parse for ccp/zone/reading
      const txt = transcript.toLowerCase();
      const zone = ZONES.find(z => txt.includes(z.toLowerCase().split(' ')[0])) || 'Cold Storage A';
      const ccp = txt.includes('cook') ? 'CCP-3' : txt.includes('hot hold') ? 'CCP-4' : txt.includes('receiv') ? 'CCP-1' : txt.includes('sanit') ? 'CCP-7' : txt.includes('allergen') ? 'CCP-6' : 'CCP-2';
      const reading = (transcript.match(/(-?\d+\s*point\s*\d+|-?\d+)\s*(degrees|ppm|rlu)?/i)?.[0] || '—')
        .replace(/point/i, '.').replace(/\s+/g,'');
      addLog({ ccp, zone, kind:'voice', user:'AS', reading, note: transcript, status:'pass' });
      toast({tone:'success', title:'Voice log committed', body:`${ccp} · ${zone}`});
      setTranscript('');
      setCommitting(false);
    }, 900);
  };

  const filtered = logs.filter(l => filterKind === 'all' || l.kind === filterKind);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Voice Input Logs"
        title="Speak the check, ship the record"
        subtitle="Hands-free HACCP entry. FS-Voice transcribes Thai + English, classifies the CCP, and writes a signed audit log."
        actions={
          <>
            <Button variant="outline" icon={<I.Download size={14}/>}>Export CSV</Button>
            <Button variant="outline" icon={<I.Plus size={14}/>} onClick={()=>{
              addLog({ ccp:'CCP-2', zone:'Cold Storage A', kind:'manual', user:'AS', reading:'4.0°C', note:'Manual entry from form', status:'pass' });
              toast({tone:'info', title:'Manual entry added'});
            }}>Manual entry</Button>
          </>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Recorder */}
        <Card className="xl:col-span-5 relative overflow-hidden">
          <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none"/>
          <div className="relative p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500">FS-Voice · th-TH + en-US</div>
                <div className="text-[18px] font-semibold tracking-tight mt-1">Voice HACCP entry</div>
              </div>
              <Badge tone={recording ? 'danger' : 'neutral'} dot>{recording ? 'recording' : 'idle'}</Badge>
            </div>

            {/* Big mic */}
            <div className="flex flex-col items-center mt-6">
              <button onClick={()=> recording ? stopAndCommit() : setRecording(true)}
                className={cx('relative h-28 w-28 rounded-full flex items-center justify-center transition shadow-pop',
                  recording ? 'bg-danger-500 text-white' : 'bg-shield-500 text-ink-950')}>
                {recording && <span className="absolute inset-0 rounded-full bg-danger-500 opacity-40 animate-ripple"/>}
                {recording ? <I.Pause size={28} stroke={2}/> : <I.Mic size={28} stroke={2}/>}
              </button>
              <div className="mt-4 text-[12.5px] text-ink-500">
                {recording ? <>Recording · <span className="font-mono">{String(Math.floor(recTime/60)).padStart(2,'0')}:{String(recTime%60).padStart(2,'0')}</span></>
                  : 'Tap mic to start, again to commit'}
              </div>
              <div className="w-full mt-4">
                <VoiceMeter active={recording} level={level}/>
              </div>
            </div>

            <div className="mt-5 surface-2 rounded-2xl p-4 min-h-[120px]">
              <div className="flex items-center justify-between mb-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500">Live transcript</div>
                {committing && <Badge tone="info" dot>committing…</Badge>}
              </div>
              <p className="text-[14px] leading-relaxed text-ink-800 dark:text-ink-100">
                {transcript || <span className="text-ink-500 italic">Try: "Cold storage A, three point eight degrees, pre-shift check."</span>}
                {recording && <span className="inline-block ml-1 w-[6px] h-[14px] align-middle bg-shield-500 animate-pulseDot"/>}
              </p>
              {transcript && !recording && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge tone="success">✓ CCP detected</Badge>
                  <Badge tone="info">✓ Zone parsed</Badge>
                  <Badge tone="outline">✓ Numeric reading</Badge>
                </div>
              )}
            </div>

            <div className="mt-4">
              <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-2">Quick phrases</div>
              <div className="flex flex-wrap gap-1.5">
                {VOICE_TEMPLATES.slice(0,4).map(t => (
                  <button key={t} onClick={()=>{ setTranscript(t); }} className="text-[11.5px] surface-2 rounded-xl px-2.5 py-1.5 hover:bg-ink-100 dark:hover:bg-ink-700">{t.length > 48 ? t.slice(0,46)+'…' : t}</button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Log list */}
        <Card className="xl:col-span-7">
          <div className="flex items-center justify-between p-4 border-b hairline">
            <div>
              <div className="text-[14px] font-semibold">HACCP log entries</div>
              <div className="text-[11.5px] text-ink-500">Edit or delete with full audit trail</div>
            </div>
            <Segmented options={[
              {value:'all',label:'All'},
              {value:'voice',label:'Voice'},
              {value:'manual',label:'Manual'},
              {value:'auto',label:'Auto'},
            ]} value={filterKind} onChange={setFilterKind}/>
          </div>
          <div className="max-h-[640px] overflow-auto divide-y hairline">
            {filtered.map(l => (
              <div key={l.id} className="px-5 py-3.5 group flex items-start gap-3 hover:bg-ink-100/40 dark:hover:bg-ink-800/40">
                <div className={cx('mt-0.5 h-9 w-9 shrink-0 rounded-xl flex items-center justify-center',
                  l.kind==='voice' ? 'bg-shield-500/15 text-shield-700 dark:text-shield-200'
                  : l.kind==='auto' ? 'bg-info-500/15 text-info-600'
                  : 'bg-ink-200 dark:bg-ink-700 text-ink-700 dark:text-ink-200')}>
                  {l.kind==='voice' ? <I.Mic size={14}/> : l.kind==='auto' ? <I.Cpu size={14}/> : <I.Edit size={14}/>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10.5px] font-mono text-ink-500">{l.id}</span>
                    <Badge tone="outline">{l.ccp}</Badge>
                    <Badge tone="neutral">{l.zone}</Badge>
                    <Badge tone={l.status==='pass'?'success':l.status==='warn'?'warn':'danger'} dot>{l.status}</Badge>
                    <span className="text-[10.5px] text-ink-400 ml-auto">{timeAgo(l.ts)}</span>
                  </div>
                  <div className="text-[13px] mt-1 leading-snug text-ink-800 dark:text-ink-100">{l.note}</div>
                  <div className="text-[11px] text-ink-500 mt-1 flex items-center gap-2">
                    <span className="font-mono">{l.reading}</span>
                    <span>·</span>
                    <span>by {l.user}</span>
                  </div>
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition flex gap-1">
                  <button title="Edit" onClick={()=>setEditLog(l)} className="h-7 w-7 rounded-lg surface-2 flex items-center justify-center hover:bg-ink-200 dark:hover:bg-ink-700"><I.Edit size={12}/></button>
                  <button title="Delete" onClick={()=>{ deleteLog(l.id); toast({tone:'warn',title:'Log deleted',body:l.id}); }}
                    className="h-7 w-7 rounded-lg surface-2 flex items-center justify-center hover:bg-danger-500/15 hover:text-danger-500"><I.Trash size={12}/></button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <EditLogModal log={editLog} onClose={()=>setEditLog(null)}/>
    </div>
  );
}



