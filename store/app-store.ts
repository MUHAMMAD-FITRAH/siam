// @ts-nocheck
'use client';

import { create } from 'zustand';
// ──────────────────────────────────────────────────────────────────────────
// store.jsx — Zustand-style global store + simulated realtime feed
// ──────────────────────────────────────────────────────────────────────────

const createStore = (init) => {
  let state = init((p) => set(p), () => state);
  const listeners = new Set();
  function set(partial) {
    const next = typeof partial === 'function' ? partial(state) : partial;
    state = { ...state, ...next };
    listeners.forEach((l) => l());
  }
  function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  function getState() { return state; }
  function useStore(selector = (s) => s, eq = Object.is) {
    const [, force] = React.useReducer((x) => x + 1, 0);
    const ref = React.useRef(selector(state));
    React.useEffect(() => subscribe(() => {
      const next = selector(state);
      if (!eq(ref.current, next)) { ref.current = next; force(); }
    }), [selector]);
    return selector(state);
  }
  useStore.getState = getState;
  useStore.setState = set;
  useStore.subscribe = subscribe;
  return useStore;
};

// ── Seed data ────────────────────────────────────────────────────────────
const FACILITIES = ['Bangkok DC-1', 'Chiang Mai Plant', 'Phuket Cold Store', 'Khon Kaen Kitchen'];
const ZONES = ['Receiving', 'Cold Storage A', 'Cold Storage B', 'Prep Line 1', 'Prep Line 2', 'Cook Zone', 'Blast Chiller', 'Pack Line', 'Dispatch Dock', 'Dry Goods'];
const STAFF = [
  { id: 'u01', name: 'Aroon Saetang',     role: 'QA Lead',     init: 'AS' },
  { id: 'u02', name: 'Mira Phongpan',     role: 'Line Op',     init: 'MP' },
  { id: 'u03', name: 'Niran Thawatchai',  role: 'Cold Chain',  init: 'NT' },
  { id: 'u04', name: 'Suchada Worawong',  role: 'Shift Mgr',   init: 'SW' },
  { id: 'u05', name: 'Kittisak R.',       role: 'Sanitation',  init: 'KR' },
];

const HACCP_PRINCIPLES = [
  { code: 'CCP-1', name: 'Receiving inspection',     limit: '≤ 5°C' },
  { code: 'CCP-2', name: 'Cold storage temperature', limit: '≤ 4°C' },
  { code: 'CCP-3', name: 'Cooking core temperature', limit: '≥ 75°C / 15s' },
  { code: 'CCP-4', name: 'Hot holding',              limit: '≥ 63°C' },
  { code: 'CCP-5', name: 'Rapid cooling',            limit: '60→10°C ≤ 2h' },
  { code: 'CCP-6', name: 'Allergen segregation',     limit: 'Visual + swab' },
  { code: 'CCP-7', name: 'Sanitation & hygiene',     limit: 'ATP ≤ 30 RLU' },
];

const seedSensors = () => ([
  { id: 'S-01', zone: 'Cold Storage A', kind: 'temp',     unit: '°C',  target: 4,    range: [2, 6],   value: 3.8,  status: 'ok' },
  { id: 'S-02', zone: 'Cold Storage B', kind: 'temp',     unit: '°C',  target: 4,    range: [2, 6],   value: 4.4,  status: 'ok' },
  { id: 'S-03', zone: 'Blast Chiller',  kind: 'temp',     unit: '°C',  target: -18,  range: [-22,-15],value: -19.2,status: 'ok' },
  { id: 'S-04', zone: 'Cook Zone',      kind: 'temp',     unit: '°C',  target: 78,   range: [72, 95], value: 81.5, status: 'ok' },
  { id: 'S-05', zone: 'Prep Line 1',    kind: 'humidity', unit: '%',   target: 55,   range: [40, 70], value: 58,   status: 'ok' },
  { id: 'S-06', zone: 'Dry Goods',      kind: 'humidity', unit: '%',   target: 50,   range: [35, 65], value: 47,   status: 'ok' },
  { id: 'S-07', zone: 'Receiving',      kind: 'temp',     unit: '°C',  target: 5,    range: [2, 8],   value: 6.1,  status: 'warn' },
  { id: 'S-08', zone: 'Pack Line',      kind: 'humidity', unit: '%',   target: 50,   range: [35, 60], value: 51,   status: 'ok' },
  { id: 'S-09', zone: 'Dispatch Dock',  kind: 'temp',     unit: '°C',  target: 6,    range: [3, 10],  value: 7.2,  status: 'ok' },
  { id: 'S-10', zone: 'Cold Storage A', kind: 'humidity', unit: '%',   target: 80,   range: [70, 90], value: 82,   status: 'ok' },
]);

const seedCameras = () => ([
  { id: 'CAM-01', zone: 'Cook Zone',     status: 'live', ai: 'Glove + hairnet', conf: 0.97, fps: 30, model: 'FS-Vision v3.2', alerts: 0 },
  { id: 'CAM-02', zone: 'Prep Line 1',   status: 'live', ai: 'Cross-contam',     conf: 0.94, fps: 30, model: 'FS-Vision v3.2', alerts: 1 },
  { id: 'CAM-03', zone: 'Cold Storage A',status: 'live', ai: 'Door open dwell',  conf: 0.88, fps: 24, model: 'FS-Vision v3.1', alerts: 0 },
  { id: 'CAM-04', zone: 'Receiving',     status: 'degraded', ai: 'PPE compliance',conf: 0.71, fps: 18, model: 'FS-Vision v3.1', alerts: 2 },
  { id: 'CAM-05', zone: 'Dispatch Dock', status: 'live', ai: 'Pallet temp drift',conf: 0.91, fps: 24, model: 'FS-Vision v3.2', alerts: 0 },
  { id: 'CAM-06', zone: 'Pack Line',     status: 'offline', ai: 'Foreign object', conf: 0,    fps: 0,  model: 'FS-Vision v3.2', alerts: 0 },
]);

const initialLogs = [
  { id: 'LG-1042', ccp: 'CCP-2', kind: 'voice',  zone: 'Cold Storage A', user: 'AS', ts: Date.now() - 60_000*3,  reading: '3.8°C', note: 'Pre-shift check OK', status: 'pass' },
  { id: 'LG-1041', ccp: 'CCP-3', kind: 'manual', zone: 'Cook Zone',      user: 'MP', ts: Date.now() - 60_000*9,  reading: '81.5°C', note: 'Chicken thigh — probe 15s', status: 'pass' },
  { id: 'LG-1040', ccp: 'CCP-1', kind: 'voice',  zone: 'Receiving',      user: 'NT', ts: Date.now() - 60_000*14, reading: '6.1°C', note: 'Inbound dairy slightly above target — corrective taken', status: 'warn' },
  { id: 'LG-1039', ccp: 'CCP-4', kind: 'auto',   zone: 'Pack Line',      user: 'system', ts: Date.now() - 60_000*22, reading: '64.0°C', note: 'Hot holding nominal', status: 'pass' },
  { id: 'LG-1038', ccp: 'CCP-7', kind: 'manual', zone: 'Prep Line 1',    user: 'KR', ts: Date.now() - 60_000*31, reading: '24 RLU', note: 'ATP swab post-clean', status: 'pass' },
  { id: 'LG-1037', ccp: 'CCP-6', kind: 'voice',  zone: 'Prep Line 2',    user: 'SW', ts: Date.now() - 60_000*44, reading: '—',     note: 'Allergen changeover — peanut → none', status: 'pass' },
  { id: 'LG-1036', ccp: 'CCP-5', kind: 'auto',   zone: 'Blast Chiller',  user: 'system', ts: Date.now() - 60_000*58, reading: '60→9°C / 1h48m', note: 'Cooling profile within window', status: 'pass' },
  { id: 'LG-1035', ccp: 'CCP-2', kind: 'voice',  zone: 'Cold Storage B', user: 'AS', ts: Date.now() - 60_000*72, reading: '4.4°C', note: 'Door cycling normal', status: 'pass' },
];

const initialAlerts = [
  { id: 'AL-220', sev: 'high',   ccp: 'CCP-1', zone: 'Receiving',   ts: Date.now()-60_000*4,  msg: 'Receiving probe reading 6.1°C exceeds 5°C limit — chilled dairy lot RX-8821', state: 'open' },
  { id: 'AL-219', sev: 'medium', ccp: 'CCP-4', zone: 'Pack Line',   ts: Date.now()-60_000*18, msg: 'CAM-04 offline ≥ 12m — PPE coverage at 60% (target 95%)', state: 'open' },
  { id: 'AL-218', sev: 'low',    ccp: 'CCP-3', zone: 'Cook Zone',   ts: Date.now()-60_000*46, msg: 'Probe calibration drift detected — schedule re-cal within 24h', state: 'ack' },
  { id: 'AL-217', sev: 'low',    ccp: 'CCP-7', zone: 'Sanitation',  ts: Date.now()-60_000*120,msg: 'AI suggests adding ATP swab to evening close-out checklist', state: 'resolved' },
];

// rolling 60 ticks of food safety score
const seedScoreSeries = () => {
  const out = []; let s = 96;
  for (let i = 0; i < 60; i++) { s += (Math.random()-0.5)*0.6; out.push(+s.toFixed(2)); }
  return out;
};


export const ROUTE_PATHS = {
  dashboard: '/dashboard',
  monitoring: '/ai-monitoring',
  cctv: '/cctv',
  voice: '/voice-logs',
  iot: '/iot',
  analytics: '/analytics',
  reports: '/reports',
  settings: '/settings'
};

export function applyTheme(t) {
  if (typeof document === 'undefined') return;
  const r = document.documentElement;
  if (t === 'dark') r.classList.add('dark'); else r.classList.remove('dark');
}

const initialTheme = () => {
  if (typeof window === 'undefined') return 'dark';
  return localStorage.getItem('fs.theme') || 'dark';
};

export const useApp = create((set, get) => ({
  route: 'dashboard',
  navigate: (route) => {
    set({ route, sidebarOpen: false });
    if (typeof window !== 'undefined') window.location.href = ROUTE_PATHS[route] || '/dashboard';
  },
  theme: initialTheme(),
  setTheme: (t) => {
    if (typeof window !== 'undefined') localStorage.setItem('fs.theme', t);
    set({ theme: t });
    applyTheme(t);
  },
  sidebarOpen: false,
  setSidebar: (v) => set({ sidebarOpen: v }),
  facility: FACILITIES[0],
  setFacility: (f) => set({ facility: f }),
  toasts: [],
  toast: (t) => {
    const id = Math.random().toString(36).slice(2,8);
    const item = { id, ts: Date.now(), tone: 'info', ttl: 3800, ...t };
    set((s)=>({ toasts: [...s.toasts, item]}));
    setTimeout(() => set((s)=>({ toasts: s.toasts.filter(x=>x.id!==id)})), item.ttl);
  },
  dismissToast: (id) => set((s)=>({ toasts: s.toasts.filter(x=>x.id!==id) })),
  sensors: seedSensors(),
  cameras: seedCameras(),
  logs: initialLogs,
  alerts: initialAlerts,
  scoreSeries: seedScoreSeries(),
  activeIncidents: 2,
  sensorHistory: (() => {
    const h = {};
    seedSensors().forEach(s => {
      const arr = []; let v = s.value;
      for (let i=0;i<30;i++) { v += (Math.random()-0.5)*0.3; arr.push(+v.toFixed(2)); }
      h[s.id] = arr;
    });
    return h;
  })(),
  addLog: (log) => set((s)=>({ logs: [{ id: 'LG-'+(1042+s.logs.length+1), ts: Date.now(), ...log }, ...s.logs] })),
  updateLog: (id, patch) => set((s)=>({ logs: s.logs.map(l=>l.id===id?{...l,...patch}:l) })),
  deleteLog: (id) => set((s)=>({ logs: s.logs.filter(l=>l.id!==id) })),
  ackAlert: (id) => set((s)=>({ alerts: s.alerts.map(a=>a.id===id?{...a,state:'ack'}:a) })),
  resolveAlert: (id) => set((s)=>({ alerts: s.alerts.map(a=>a.id===id?{...a,state:'resolved'}:a) })),
  liveData: true,
  setLiveData: (v) => set({ liveData: v }),
  notifications: { email: true, slack: true, sms: false, push: true },
  setNotifications: (k, v) => set((s)=>({ notifications: { ...s.notifications, [k]: v }})),
  density: 'comfortable',
  setDensity: (d) => set({ density: d }),
  aiAgent: { ccpAuto: true, voiceTranscribe: true, ccvDetect: true, autoEscalate: false },
  setAiAgent: (k, v) => set((s)=>({ aiAgent: { ...s.aiAgent, [k]: v } })),
}));

let tickerStarted = false;
export function startRealtimeTicker() {
  if (tickerStarted || typeof window === 'undefined') return;
  tickerStarted = true;
  applyTheme(useApp.getState().theme);
  setInterval(() => {
    const s = useApp.getState();
    if (!s.liveData) return;
    const sensors = s.sensors.map((sn) => {
      const drift = (Math.random() - 0.5) * (sn.kind === 'temp' ? 0.4 : 0.6);
      const value = +(sn.value + drift).toFixed(2);
      const [lo, hi] = sn.range;
      let status = 'ok';
      if (value < lo - 0.5 || value > hi + 0.5) status = 'crit';
      else if (value < lo || value > hi) status = 'warn';
      return { ...sn, value, status };
    });
    const history = { ...s.sensorHistory };
    sensors.forEach((sn) => {
      const arr = (history[sn.id] || []).slice(-29);
      arr.push(sn.value);
      history[sn.id] = arr;
    });
    const last = s.scoreSeries[s.scoreSeries.length-1] ?? 96;
    const critCount = sensors.filter(x=>x.status!=='ok').length;
    const target = 98 - critCount * 1.6;
    const next = +(last + (target - last) * 0.15 + (Math.random()-0.5)*0.3).toFixed(2);
    const scoreSeries = [...s.scoreSeries.slice(-59), Math.max(70, Math.min(100, next))];

    let alerts = s.alerts;
    let cameras = s.cameras;
    if (Math.random() < 0.12) {
      cameras = s.cameras.map((cam, index) => index === Math.floor(Math.random()*s.cameras.length)
        ? { ...cam, alerts: Math.max(0, cam.alerts + (Math.random() > 0.55 ? 1 : -1)), conf: cam.status === 'live' ? +(0.84 + Math.random()*0.14).toFixed(2) : cam.conf }
        : cam);
    }
    if (Math.random() < 0.08) {
      const sn = sensors[Math.floor(Math.random()*sensors.length)];
      alerts = [{ id: 'AL-' + Math.floor(300 + Math.random()*700), sev: sn.status === 'crit' ? 'high' : 'medium', ccp: 'CCP-2', zone: sn.zone, ts: Date.now(), msg: `${sn.id} ${sn.kind} reading ${sn.value}${sn.unit} drifting outside target band`, state: 'open' }, ...s.alerts].slice(0, 12);
    }

    useApp.setState({ sensors, cameras, alerts, sensorHistory: history, scoreSeries });
  }, 1500);
}

export { FACILITIES, ZONES, STAFF, HACCP_PRINCIPLES };

