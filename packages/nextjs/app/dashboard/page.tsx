'use client';

import { Navbar } from '@/components/Navbar';
import { CampaignDashboard } from '@/components/CampaignDashboard';

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* ── Ambient background ───────────────────────────────────────────── */}
      <div className="fixed inset-0 -z-20 bg-background" />
      <div
        className="fixed -z-10 top-0 left-0 w-[700px] h-[500px] opacity-15 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 10% 10%, hsla(262,83%,58%,0.3) 0%, transparent 60%)',
        }}
      />
      <div
        className="fixed -z-10 bottom-0 right-0 w-[500px] h-[400px] opacity-10 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 90% 90%, hsla(200,98%,39%,0.3) 0%, transparent 60%)',
        }}
      />
      <div
        className="fixed inset-0 -z-10 opacity-[0.025] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      <Navbar />
      <main id="main-content" className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <CampaignDashboard />
      </main>
    </div>
  );
}
