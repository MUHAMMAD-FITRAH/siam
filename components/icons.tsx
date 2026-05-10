// @ts-nocheck
// Lucide-style stroke icons. Keep them small + consistent.
const Ic = (props) => {
  const { size = 16, stroke = 1.6, children, className = '', ...rest } = props;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size}
      viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"
      className={className} {...rest}>{children}</svg>
  );
};

export const I = {
  Shield:    (p) => <Ic {...p}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/></Ic>,
  Home:      (p) => <Ic {...p}><path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/></Ic>,
  Activity:  (p) => <Ic {...p}><path d="M3 12h4l3-9 4 18 3-9h4"/></Ic>,
  Cam:       (p) => <Ic {...p}><path d="M3 7h11l4 3v7a2 2 0 0 1-2 2H3z"/><circle cx="9" cy="13" r="3"/></Ic>,
  Mic:       (p) => <Ic {...p}><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></Ic>,
  Sensor:    (p) => <Ic {...p}><circle cx="12" cy="12" r="2"/><path d="M5.6 5.6a9 9 0 0 0 0 12.8"/><path d="M18.4 5.6a9 9 0 0 1 0 12.8"/><path d="M8.5 8.5a5 5 0 0 0 0 7"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></Ic>,
  Chart:     (p) => <Ic {...p}><path d="M3 21h18"/><path d="M6 17V9"/><path d="M11 17V5"/><path d="M16 17v-7"/><path d="M21 17v-3"/></Ic>,
  Doc:       (p) => <Ic {...p}><path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/><path d="M9 13h6"/><path d="M9 17h6"/></Ic>,
  Cog:       (p) => <Ic {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h0a1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></Ic>,
  Bell:      (p) => <Ic {...p}><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 21a2 2 0 0 0 4 0"/></Ic>,
  Search:    (p) => <Ic {...p}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></Ic>,
  Sun:       (p) => <Ic {...p}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></Ic>,
  Moon:      (p) => <Ic {...p}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></Ic>,
  Plus:      (p) => <Ic {...p}><path d="M12 5v14"/><path d="M5 12h14"/></Ic>,
  Minus:     (p) => <Ic {...p}><path d="M5 12h14"/></Ic>,
  Check:     (p) => <Ic {...p}><path d="M5 12.5 10 17l9-10"/></Ic>,
  X:         (p) => <Ic {...p}><path d="M6 6l12 12"/><path d="M18 6 6 18"/></Ic>,
  Alert:     (p) => <Ic {...p}><path d="M12 3 2 21h20Z"/><path d="M12 10v5"/><path d="M12 18h.01"/></Ic>,
  Info:      (p) => <Ic {...p}><circle cx="12" cy="12" r="9"/><path d="M12 8h.01"/><path d="M11 12h1v5h1"/></Ic>,
  Trash:     (p) => <Ic {...p}><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6v15h12V6"/><path d="M10 11v6"/><path d="M14 11v6"/></Ic>,
  Edit:      (p) => <Ic {...p}><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></Ic>,
  Play:      (p) => <Ic {...p}><path d="M6 4v16l14-8Z"/></Ic>,
  Pause:     (p) => <Ic {...p}><path d="M6 4h4v16H6Z"/><path d="M14 4h4v16h-4Z"/></Ic>,
  Wave:      (p) => <Ic {...p}><path d="M3 12h2"/><path d="M7 8v8"/><path d="M11 5v14"/><path d="M15 9v6"/><path d="M19 11v2"/></Ic>,
  Cpu:       (p) => <Ic {...p}><rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3"/><path d="M15 2v3"/><path d="M9 19v3"/><path d="M15 19v3"/><path d="M2 9h3"/><path d="M2 15h3"/><path d="M19 9h3"/><path d="M19 15h3"/></Ic>,
  Thermo:    (p) => <Ic {...p}><path d="M14 14V4a2 2 0 1 0-4 0v10a4 4 0 1 0 4 0Z"/></Ic>,
  Drop:      (p) => <Ic {...p}><path d="M12 3s7 8 7 12a7 7 0 0 1-14 0c0-4 7-12 7-12Z"/></Ic>,
  Chevron:   (p) => <Ic {...p}><path d="m9 6 6 6-6 6"/></Ic>,
  ChevronD:  (p) => <Ic {...p}><path d="m6 9 6 6 6-6"/></Ic>,
  ArrowUp:   (p) => <Ic {...p}><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></Ic>,
  ArrowDown: (p) => <Ic {...p}><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></Ic>,
  Filter:    (p) => <Ic {...p}><path d="M3 5h18l-7 9v6l-4-2v-4Z"/></Ic>,
  Download:  (p) => <Ic {...p}><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></Ic>,
  Upload:    (p) => <Ic {...p}><path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M5 3h14"/></Ic>,
  Logout:    (p) => <Ic {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></Ic>,
  User:      (p) => <Ic {...p}><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></Ic>,
  Eye:       (p) => <Ic {...p}><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></Ic>,
  Maximize:  (p) => <Ic {...p}><path d="M4 9V4h5"/><path d="M20 9V4h-5"/><path d="M4 15v5h5"/><path d="M20 15v5h-5"/></Ic>,
  Cloud:     (p) => <Ic {...p}><path d="M17 18a4 4 0 0 0 1-7.9A6 6 0 0 0 6 11a4 4 0 0 0 0 8h11Z"/></Ic>,
  Wifi:      (p) => <Ic {...p}><path d="M2 9a16 16 0 0 1 20 0"/><path d="M5 12.5a11 11 0 0 1 14 0"/><path d="M8.5 16a6 6 0 0 1 7 0"/><path d="M12 19h.01"/></Ic>,
  Bolt:      (p) => <Ic {...p}><path d="M13 2 3 14h7l-1 8 11-12h-7Z"/></Ic>,
  More:      (p) => <Ic {...p}><circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/></Ic>,
  Refresh:   (p) => <Ic {...p}><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></Ic>,
  Cal:       (p) => <Ic {...p}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M8 3v4"/><path d="M16 3v4"/></Ic>,
  Lock:      (p) => <Ic {...p}><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></Ic>,
  Database:  (p) => <Ic {...p}><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></Ic>,
  Sparkles:  (p) => <Ic {...p}><path d="M12 3v4"/><path d="M12 17v4"/><path d="M3 12h4"/><path d="M17 12h4"/><path d="m6 6 2 2"/><path d="m16 16 2 2"/><path d="m6 18 2-2"/><path d="m16 8 2-2"/></Ic>,
  Menu:      (p) => <Ic {...p}><path d="M3 6h18"/><path d="M3 12h18"/><path d="M3 18h18"/></Ic>,
  Send:      (p) => <Ic {...p}><path d="m4 11 16-7-7 16-2-7Z"/></Ic>,
  Folder:    (p) => <Ic {...p}><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></Ic>,
  Branch:    (p) => <Ic {...p}><circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="12" r="2"/><path d="M6 7v10"/><path d="M6 12c6 0 10-2 10-5"/></Ic>,
  Globe:     (p) => <Ic {...p}><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/></Ic>,
};



