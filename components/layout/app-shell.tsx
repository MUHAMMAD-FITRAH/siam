// @ts-nocheck
'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Toaster as SonnerToaster } from 'sonner';
import { Sidebar } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';
import { Toaster } from '@/components/ui/primitives';
import { ROUTE_PATHS, applyTheme, startRealtimeTicker, useApp } from '@/store/app-store';

const SHORTCUT_ROUTES = ['dashboard', 'monitoring', 'cctv', 'voice', 'iot', 'analytics', 'reports', 'settings'];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  React.useEffect(() => {
    startRealtimeTicker();
    applyTheme(useApp.getState().theme);
    const timer = window.setTimeout(() => {
      useApp.getState().toast({
        tone: 'success',
        title: 'FoodShield AI online',
        body: '6 cameras, 10 sensors, 5 operators connected.'
      });
    }, 600);
    return () => window.clearTimeout(timer);
  }, []);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && /^[1-8]$/.test(e.key)) {
        e.preventDefault();
        const route = SHORTCUT_ROUTES[Number(e.key) - 1];
        router.push(ROUTE_PATHS[route] || '/dashboard');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [router]);

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar />
        <main className="flex-1 px-4 lg:px-8 py-6 lg:py-8 max-w-[1600px] w-full mx-auto">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>
      <Toaster />
      <SonnerToaster richColors closeButton />
    </div>
  );
}

