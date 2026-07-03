'use client';

import { Navbar } from '@/components/Navbar';
import { CampaignCreator } from '@/components/CampaignCreator';

export default function CreatePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* ── Ambient background ───────────────────────────────────────────── */}
      <div className="fixed inset-0 -z-20 bg-background" />
      <div
        className="fixed -z-10 top-0 right-0 w-[600px] h-[500px] opacity-20 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 80% 20%, hsla(262,83%,58%,0.35) 0%, transparent 60%)',
        }}
      />
      <div
        className="fixed -z-10 bottom-0 left-0 w-[500px] h-[400px] opacity-15 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 20% 80%, hsla(200,98%,39%,0.3) 0%, transparent 60%)',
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
      <main id="main-content" className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-16">
        {/* Page header */}
        <div className="max-w-2xl mx-auto mb-6 sm:mb-8 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium"
            style={{
              background: 'hsla(262,83%,58%,0.12)',
              border: '1px solid hsla(262,83%,58%,0.3)',
              color: 'hsl(262,83%,75%)',
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: 'hsl(262,83%,65%)' }}
            />
            FHEVM Encrypted
          </div>
          <h1 className="text-3xl font-bold text-foreground">Create distribution</h1>
          <p className="text-muted-foreground">
            Upload a recipient CSV, encrypt allocations with FHEVM, and deploy your distribution contract.
          </p>
        </div>

        {/* Wizard */}
        <CampaignCreator />
      </main>
    </div>
  );
}
