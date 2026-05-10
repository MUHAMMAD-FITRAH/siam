// @ts-nocheck
'use client';

import React from 'react';
import { I } from '@/components/icons';
import { Button, Card, CardHeader, CardBody, Badge, Input, Textarea, Toggle, Segmented, Stat, LiveDot, Sparkline, BarMicro, Progress, Skeleton, Kbd, Avatar, Modal, Empty, PageHeader, timeAgo, fmtTime, cx } from '@/components/ui/primitives';
import { useApp, ZONES, STAFF, HACCP_PRINCIPLES } from '@/store/app-store';

// ──────────────────────────────────────────────────────────────────────────
// page-settings.jsx — Settings: org, theme, AI, notifications, integrations
// ──────────────────────────────────────────────────────────────────────────

function SettingsSection({ title, subtitle, children }) {
  return (
    <Card>
      <CardHeader title={title} subtitle={subtitle}/>
      <CardBody>
        <div className="space-y-4">{children}</div>
      </CardBody>
    </Card>
  );
}

export default function PageSettings() {
  const theme = useApp(s => s.theme);
  const setTheme = useApp.getState().setTheme;
  const liveData = useApp(s => s.liveData);
  const setLive = useApp.getState().setLiveData;
  const notifications = useApp(s => s.notifications);
  const setNotif = useApp.getState().setNotifications;
  const ai = useApp(s => s.aiAgent);
  const setAi = useApp.getState().setAiAgent;
  const density = useApp(s => s.density);
  const setDensity = useApp.getState().setDensity;
  const toast = useApp.getState().toast;
  const [tab, setTab] = React.useState('general');

  const tabs = [
    { id:'general',      label:'General',      icon:I.Cog },
    { id:'appearance',   label:'Appearance',   icon:I.Sun },
    { id:'ai',           label:'AI & Agents',  icon:I.Sparkles },
    { id:'notifications',label:'Notifications',icon:I.Bell },
    { id:'integrations', label:'Integrations', icon:I.Branch },
    { id:'team',         label:'Team',         icon:I.User },
    { id:'security',     label:'Security',     icon:I.Lock },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Settings"
        title="System & workspace"
        subtitle="Configure FoodShield to match your facility — appearance, AI behavior, alerting and integrations."
        actions={
          <Button variant="primary" icon={<I.Check size={14}/>} onClick={()=>toast({tone:'success',title:'Settings saved'})}>Save changes</Button>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Tab list */}
        <Card className="xl:col-span-3 self-start">
          <div className="p-2">
            {tabs.map(t => {
              const Ic = t.icon;
              const active = tab === t.id;
              return (
                <button key={t.id} onClick={()=>setTab(t.id)}
                  className={cx('w-full flex items-center gap-3 h-10 px-3 rounded-2xl text-[13px] font-medium transition',
                    active ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900 shadow-soft' : 'text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-800/60')}>
                  <Ic size={14}/>
                  <span>{t.label}</span>
                  <I.Chevron size={12} className={cx('ml-auto', active ? 'opacity-60' : 'opacity-30')}/>
                </button>
              );
            })}
          </div>
        </Card>

        <div className="xl:col-span-9 space-y-4">
          {tab === 'general' && (
            <>
              <SettingsSection title="Workspace" subtitle="Identity for this FoodShield instance">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="block">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-1">Organization</div>
                    <Input defaultValue="Sistem Siam Foods Co., Ltd."/>
                  </label>
                  <label className="block">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-1">Default facility</div>
                    <Input defaultValue="Bangkok DC-1"/>
                  </label>
                  <label className="block">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-1">Time zone</div>
                    <Input defaultValue="Asia/Bangkok (UTC+7)"/>
                  </label>
                  <label className="block">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-1">Locale</div>
                    <Input defaultValue="en-US · th-TH"/>
                  </label>
                </div>
              </SettingsSection>
              <SettingsSection title="Live data" subtitle="Realtime telemetry and event stream behavior">
                <Toggle checked={liveData} onChange={setLive} label="Stream realtime data" hint="Sensors, CCTV inferences and event feeds update every 1.5s. Pause to freeze the dashboard."/>
                <div className="dotted-divider"/>
                <Toggle checked={true} onChange={()=>{}} label="Auto-rollup hourly digests" hint="The agent assembles a one-line summary of each hour for the audit ledger."/>
              </SettingsSection>
            </>
          )}

          {tab === 'appearance' && (
            <SettingsSection title="Appearance" subtitle="Theme and density">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-2">Theme</div>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id:'light', label:'Light',  preview:'bg-white border-ink-200' },
                    { id:'dark',  label:'Dark',   preview:'bg-ink-900 border-ink-700' },
                    { id:'auto',  label:'System', preview:'bg-gradient-to-r from-white via-ink-200 to-ink-900 border-ink-300' },
                  ].map(o => (
                    <button key={o.id}
                      onClick={()=>{ if (o.id !== 'auto') setTheme(o.id); }}
                      className={cx('text-left rounded-2xl border p-3 hairline relative',
                        theme === o.id ? 'ring-2 ring-shield-500/50' : '')}>
                      <div className={cx('h-16 rounded-xl border', o.preview)}/>
                      <div className="text-[12.5px] font-medium mt-2">{o.label}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="dotted-divider"/>
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-2">Density</div>
                <Segmented options={[
                  {value:'compact',label:'Compact'},
                  {value:'comfortable',label:'Comfortable'},
                  {value:'spacious',label:'Spacious'},
                ]} value={density} onChange={setDensity}/>
              </div>
              <div className="dotted-divider"/>
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-2">Accent color</div>
                <div className="flex items-center gap-2">
                  {['oklch(0.66 0.17 160)','oklch(0.68 0.13 245)','oklch(0.72 0.16 50)','oklch(0.66 0.20 25)','oklch(0.62 0.18 295)'].map(c => (
                    <button key={c} className="h-9 w-9 rounded-2xl border-2 border-white dark:border-ink-900 ring-1 hairline" style={{ background: c }}/>
                  ))}
                </div>
              </div>
            </SettingsSection>
          )}

          {tab === 'ai' && (
            <SettingsSection title="AI & Agents" subtitle="What FS-Agent is allowed to do autonomously">
              <Toggle checked={ai.ccpAuto} onChange={(v)=>setAi('ccpAuto', v)} label="Auto-classify CCP for incoming logs" hint="Maps voice/manual entries to the right HACCP critical control point."/>
              <div className="dotted-divider"/>
              <Toggle checked={ai.voiceTranscribe} onChange={(v)=>setAi('voiceTranscribe', v)} label="Voice transcription" hint="On-device + cloud fallback. Supports Thai and English."/>
              <div className="dotted-divider"/>
              <Toggle checked={ai.ccvDetect} onChange={(v)=>setAi('ccvDetect', v)} label="CCTV vision inference" hint="PPE, cross-contamination, dwell time, foreign object detection."/>
              <div className="dotted-divider"/>
              <Toggle checked={ai.autoEscalate} onChange={(v)=>setAi('autoEscalate', v)} label="Auto-escalate to QA Lead" hint="When confidence ≥ 90% and severity ≥ medium, page the on-call QA without human triage."/>
              <div className="dotted-divider"/>
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500 mb-2">Inference model</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { id:'edge',   name:'FS-Vision v3.2 Edge',   desc:'On-device · NVIDIA Jetson · 84ms p95', tone:'success' },
                    { id:'cloud',  name:'FS-Vision v3.4 Cloud',  desc:'Higher precision · 220ms p95',         tone:'info' },
                  ].map(o => (
                    <div key={o.id} className="surface-2 rounded-2xl p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-[13px] font-semibold">{o.name}</div>
                          <div className="text-[11.5px] text-ink-500">{o.desc}</div>
                        </div>
                        <Badge tone={o.tone} dot>{o.id === 'edge' ? 'active' : 'available'}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </SettingsSection>
          )}

          {tab === 'notifications' && (
            <SettingsSection title="Notifications" subtitle="Where and how alerts reach the team">
              <Toggle checked={notifications.push}  onChange={(v)=>setNotif('push',v)}  label="In-app push" hint="Toast and notification bell — recommended for shift leads."/>
              <div className="dotted-divider"/>
              <Toggle checked={notifications.email} onChange={(v)=>setNotif('email',v)} label="Email" hint="Digest twice daily and immediate for high severity."/>
              <div className="dotted-divider"/>
              <Toggle checked={notifications.slack} onChange={(v)=>setNotif('slack',v)} label="Slack — #qa-alerts" hint="Bot will mirror alerts and acknowledge actions."/>
              <div className="dotted-divider"/>
              <Toggle checked={notifications.sms}   onChange={(v)=>setNotif('sms',v)}   label="SMS to on-call" hint="Only fires on critical severity."/>
            </SettingsSection>
          )}

          {tab === 'integrations' && (
            <SettingsSection title="Integrations" subtitle="Plug FoodShield into your stack">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { name:'Slack',          desc:'Channel alerting',           on:true,  ic:I.Cloud },
                  { name:'Microsoft Teams',desc:'Alerts + channel digests',   on:false, ic:I.Cloud },
                  { name:'SAP S/4HANA',    desc:'Lot & batch sync',           on:true,  ic:I.Database },
                  { name:'Zebra MC2200',   desc:'Hand-held probe pairing',    on:true,  ic:I.Sensor },
                  { name:'Amazon S3',      desc:'Long-term audit storage',    on:true,  ic:I.Folder },
                  { name:'PagerDuty',      desc:'On-call escalation',         on:false, ic:I.Bell },
                ].map(intg => (
                  <div key={intg.name} className="surface-2 rounded-2xl p-3.5 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl surface flex items-center justify-center text-ink-700 dark:text-ink-200"><intg.ic size={16}/></div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-semibold truncate">{intg.name}</div>
                      <div className="text-[11.5px] text-ink-500 truncate">{intg.desc}</div>
                    </div>
                    {intg.on ? <Badge tone="success" dot>connected</Badge> : <Button size="sm" variant="outline">Connect</Button>}
                  </div>
                ))}
              </div>
            </SettingsSection>
          )}

          {tab === 'team' && (
            <SettingsSection title="Team" subtitle="Roles and access">
              <div className="surface-2 rounded-2xl divide-y hairline">
                {STAFF.map(u => (
                  <div key={u.id} className="flex items-center gap-3 px-4 py-3">
                    <Avatar name={u.name} init={u.init} size={32}/>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-semibold truncate">{u.name}</div>
                      <div className="text-[11.5px] text-ink-500 truncate">{u.role}</div>
                    </div>
                    <Badge tone="outline">{u.role.includes('Lead') || u.role.includes('Mgr') ? 'admin' : 'operator'}</Badge>
                    <button className="text-ink-400 hover:text-ink-900 dark:hover:text-white"><I.More size={16}/></button>
                  </div>
                ))}
              </div>
              <Button variant="outline" icon={<I.Plus size={14}/>}>Invite member</Button>
            </SettingsSection>
          )}

          {tab === 'security' && (
            <SettingsSection title="Security & compliance" subtitle="Authentication, audit, encryption">
              <Toggle checked={true} onChange={()=>{}} label="Single sign-on (SSO)" hint="SAML 2.0 via Okta · enforced for all admins."/>
              <div className="dotted-divider"/>
              <Toggle checked={true} onChange={()=>{}} label="Multi-factor authentication" hint="Required for QA Leads and shift managers."/>
              <div className="dotted-divider"/>
              <Toggle checked={true} onChange={()=>{}} label="Immutable audit ledger" hint="HACCP entries anchored to a tamper-evident hash chain."/>
              <div className="dotted-divider"/>
              <div className="surface-2 rounded-2xl p-4">
                <div className="text-[11px] font-mono uppercase tracking-wider text-ink-500">Compliance posture</div>
                <div className="grid grid-cols-3 gap-3 mt-2">
                  {[['ISO 22000','certified'],['FSSC 22000','certified'],['HACCP Codex','certified']].map(([k,v])=>(
                    <div key={k} className="text-[12.5px]">
                      <div className="font-semibold">{k}</div>
                      <Badge tone="success" dot>{v}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </SettingsSection>
          )}
        </div>
      </div>
    </div>
  );
}



