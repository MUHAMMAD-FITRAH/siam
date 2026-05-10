// ──────────────────────────────────────────────────────────────────────────
// app.jsx — root: shell + page router
// ──────────────────────────────────────────────────────────────────────────

function PageShell({ children }) {
  return (
    <div className="min-h-screen flex">
      <Sidebar/>
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar/>
        <main className="flex-1 px-4 lg:px-8 py-6 lg:py-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
      <Toaster/>
    </div>
  );
}

function App() {
  const route = useApp(s => s.route);
  const navigate = useApp.getState().navigate;

  // keyboard shortcuts ⌘1..⌘8
  React.useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && /^[1-8]$/.test(e.key)) {
        e.preventDefault();
        const map = ['dashboard','monitoring','cctv','voice','iot','analytics','reports','settings'];
        navigate(map[+e.key - 1]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // welcome toast on mount
  React.useEffect(() => {
    setTimeout(()=>useApp.getState().toast({
      tone:'success', title:'FoodShield AI online',
      body:'6 cameras, 10 sensors, 5 operators connected.'
    }), 600);
  }, []);

  let Page;
  switch (route) {
    case 'monitoring': Page = PageMonitoring; break;
    case 'cctv':       Page = PageCCTV; break;
    case 'voice':      Page = PageVoice; break;
    case 'iot':        Page = PageIoT; break;
    case 'analytics':  Page = PageAnalytics; break;
    case 'reports':    Page = PageReports; break;
    case 'settings':   Page = PageSettings; break;
    default:           Page = PageDashboard;
  }

  return (
    <PageShell>
      <div key={route} className="animate-slideUp">
        <Page/>
      </div>
    </PageShell>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
