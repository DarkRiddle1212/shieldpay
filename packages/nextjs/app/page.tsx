'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Lock, Shield, Users, CheckCircle2, ArrowRight, Zap, Eye, GitBranch, ExternalLink, Activity } from 'lucide-react';
import { Navbar } from '@/components/Navbar';

// ─── Data ────────────────────────────────────────────────────────────────────

const FEATURE_CARDS = [
  {
    icon: Lock,
    title: 'Fully encrypted allocations',
    description:
      "Each recipient's amount is encrypted on-chain with FHEVM. Nobody — not even the distributor — can see individual allocations.",
    iconBg: 'bg-violet-500/15',
    iconColor: 'text-violet-400',
    borderColor: 'hsla(250,90%,65%,0.25)',
    glowColor: 'hsla(250,90%,65%,0.15)',
  },
  {
    icon: Eye,
    title: 'Recipient-controlled reveal',
    description:
      'Recipients sign once to reveal their amount, then claim when ready. No approval tricks, no front-running risk.',
    iconBg: 'bg-cyan-500/15',
    iconColor: 'text-cyan-400',
    borderColor: 'hsla(195,100%,50%,0.25)',
    glowColor: 'hsla(195,100%,50%,0.15)',
  },
  {
    icon: Zap,
    title: 'One-transaction batch scale',
    description:
      'Upload a CSV, encrypt all allocations, deploy once. Pay hundreds of recipients in a single contract deployment.',
    iconBg: 'bg-emerald-500/15',
    iconColor: 'text-emerald-400',
    borderColor: 'hsla(142,76%,45%,0.25)',
    glowColor: 'hsla(142,76%,45%,0.15)',
  },
] as const;

const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Upload recipient list',
    description: 'Upload a CSV with wallet addresses and token amounts. ShieldPay validates every row instantly.',
    icon: GitBranch,
  },
  {
    number: '02',
    title: 'Encrypt with FHEVM',
    description: "Each allocation is encrypted client-side using Zama's Fully Homomorphic Encryption. Amounts are private on-chain.",
    icon: Lock,
  },
  {
    number: '03',
    title: 'Recipients claim privately',
    description: 'Each recipient signs to decrypt only their amount, then claims their tokens. Privacy guaranteed end-to-end.',
    icon: Users,
  },
] as const;

const STATS = [
  { value: '100%', label: 'On-chain privacy' },
  { value: 'ERC-7984', label: 'Token standard' },
  { value: '1-3s', label: 'Decrypt time' },
  { value: 'Sepolia', label: 'Testnet live' },
];

// ─── Overline label ───────────────────────────────────────────────────────────

function Overline({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="text-xs font-semibold tracking-[0.15em] uppercase"
      style={{ color: 'hsl(215,20%,55%)' }}
    >
      {children}
    </span>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">

      {/* ── Background layers ──────────────────────────────────────────── */}
      <div className="fixed inset-0 -z-20 bg-background" />
      
      {/* Enhanced gradient orbs */}
      <div
        className="fixed -z-10 top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[700px] opacity-30 pointer-events-none"
        style={{ 
          background: 'radial-gradient(ellipse at 50% 0%, hsla(250,90%,65%,0.6) 0%, hsla(195,100%,50%,0.3) 40%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      <div
        className="fixed -z-10 bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] opacity-20 pointer-events-none"
        style={{ 
          background: 'radial-gradient(ellipse at 50% 100%, hsla(195,100%,50%,0.5) 0%, hsla(250,90%,65%,0.2) 40%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      
      {/* Grid */}
      <div
        className="fixed inset-0 -z-10 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px),
            linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px)`,
          backgroundSize: '80px 80px',
        }}
      />

      {/* ── Navbar ──────────────────────────────────────────────────────── */}
      <Navbar />

      <main id="main-content" className="flex-1 w-full overflow-x-hidden">

        {/* ── HERO ────────────────────────────────────────────────────────── */}
        <section className="relative min-h-[80vh] sm:min-h-[85vh] flex items-center justify-center px-4 sm:px-6 py-24 sm:py-32 overflow-hidden">
          {/* Animated blobs */}
          <div
            className="blob-a absolute top-[-5%] left-[-3%] w-[600px] h-[600px] rounded-full pointer-events-none"
            style={{ 
              background: 'radial-gradient(circle, hsla(250,90%,65%,0.15) 0%, transparent 70%)', 
              filter: 'blur(50px)' 
            }}
          />
          <div
            className="blob-b absolute bottom-[-5%] right-[-3%] w-[600px] h-[600px] rounded-full pointer-events-none"
            style={{ 
              background: 'radial-gradient(circle, hsla(195,100%,50%,0.12) 0%, transparent 70%)', 
              filter: 'blur(50px)' 
            }}
          />

          <div className="relative max-w-5xl mx-auto text-center z-10 space-y-10">
            {/* Live badge */}
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <span
                className="inline-flex items-center gap-3 px-6 py-3 rounded-full text-sm font-semibold transition-all duration-300 hover:scale-105"
                style={{ 
                  background: 'linear-gradient(135deg, hsla(250,90%,65%,0.15), hsla(195,100%,50%,0.10))', 
                  border: '1px solid hsla(250,90%,65%,0.35)', 
                  color: 'hsl(250,90%,75%)',
                  boxShadow: '0 4px 20px hsla(250,90%,65%,0.2)',
                }}
              >
                <span className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ background: 'hsl(250,90%,70%)' }} />
                Powered by Zama FHEVM · Sepolia Testnet
              </span>
            </motion.div>

            {/* H1 */}
            <motion.div 
              initial={{ opacity: 0, y: 24 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.7, delay: 0.1 }} 
              className="space-y-6"
            >
              <h1
                className="text-6xl sm:text-7xl lg:text-8xl xl:text-9xl font-bold tracking-tight leading-[1.05]"
                style={{
                  background: 'linear-gradient(135deg, #ffffff 0%, hsl(250,90%,75%) 35%, hsl(195,100%,55%) 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Private Token
                <br />
                Distributions
              </h1>
              <p className="text-xl sm:text-2xl lg:text-3xl text-muted-foreground max-w-3xl mx-auto leading-relaxed font-light">
                Pay people confidentially using fully homomorphic encryption.
                <br className="hidden sm:block" />
                <span className="text-foreground/80">Only recipients see their allocation.</span>
              </p>
            </motion.div>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 24 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.7, delay: 0.2 }}
              className="flex flex-col sm:flex-row gap-5 justify-center items-stretch sm:items-center"
            >
              <Link href="/create" className="w-full sm:w-auto">
                <button
                  className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-3 px-10 py-5 rounded-2xl text-lg font-bold text-white transition-all duration-300 hover:scale-[1.05] active:scale-[0.98]"
                  style={{
                    background: 'linear-gradient(135deg, hsl(250,90%,65%) 0%, hsl(210,100%,60%) 50%, hsl(195,100%,50%) 100%)',
                    boxShadow: '0 0 0 1px hsla(250,90%,65%,0.4), 0 8px 32px hsla(250,90%,65%,0.45), 0 16px 48px hsla(250,90%,65%,0.25)',
                  }}
                >
                  Create distribution
                  <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
                </button>
              </Link>
              <Link href="/dashboard" className="w-full sm:w-auto">
                <button
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-10 py-5 rounded-2xl text-lg font-semibold transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]"
                  style={{ 
                    background: 'rgba(255,255,255,0.06)', 
                    border: '1.5px solid rgba(255,255,255,0.15)', 
                    color: 'hsl(0,0%,95%)',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
                  }}
                  onMouseEnter={(e) => { 
                    e.currentTarget.style.background = 'rgba(255,255,255,0.10)'; 
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'; 
                  }}
                  onMouseLeave={(e) => { 
                    e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; 
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; 
                  }}
                >
                  View distributions
                </button>
              </Link>
            </motion.div>

            {/* Trust badges */}
            <motion.div
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              transition={{ duration: 0.7, delay: 0.4 }}
              className="flex flex-wrap items-center justify-center gap-8 pt-6"
            >
              {['End-to-end encrypted', 'Non-custodial', 'Open source'].map((label) => (
                <div key={label} className="flex items-center gap-2.5">
                  <CheckCircle2 size={18} style={{ color: 'hsl(142,76%,55%)' }} />
                  <span className="text-base text-muted-foreground font-medium">{label}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ── STATS STRIP ─────────────────────────────────────────────────── */}
        <section className="w-full border-y" style={{ borderColor: 'rgba(255,255,255,0.10)', background: 'linear-gradient(to bottom, rgba(255,255,255,0.03), rgba(255,255,255,0.01))', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)' }}>
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-14 justify-items-center items-center">
              {STATS.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="text-center"
                >
                  <div
                    className="text-3xl md:text-4xl font-bold mb-2"
                    style={{
                      background: 'linear-gradient(135deg, hsl(250,90%,75%) 0%, hsl(195,100%,60%) 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}
                  >
                    {stat.value}
                  </div>
                  <div className="text-xs text-muted-foreground uppercase tracking-[0.15em] font-semibold">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── FEATURES ────────────────────────────────────────────────────── */}
        <section className="w-full py-14 sm:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16 sm:mb-20 space-y-6"
            >
              <Overline>Why ShieldPay</Overline>
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
                Built for private payments
              </h2>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                The first token distribution platform with on-chain privacy for individual allocations.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 justify-items-center">
              {FEATURE_CARDS.map((card, index) => {
                const Icon = card.icon;
                return (
                  <motion.div
                    key={card.title}
                    initial={{ opacity: 0, y: 32 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: index * 0.15 }}
                    whileHover={{ y: -8, transition: { duration: 0.3 } }}
                    className="h-full group"
                  >
                    <div
                      className="h-full rounded-3xl p-9 flex flex-col justify-between gap-7 transition-all duration-400"
                      style={{
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)',
                        border: `1.5px solid ${card.borderColor}`,
                        backdropFilter: 'blur(24px)',
                        boxShadow: `0 8px 32px ${card.glowColor}, 0 1px 2px rgba(0,0,0,0.2)`,
                      }}
                    >
                      <div className="space-y-6 flex flex-col items-center text-center">
                        <div 
                          className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl ${card.iconBg} transition-transform duration-300 group-hover:scale-110`}
                          style={{
                            boxShadow: `0 0 20px ${card.glowColor}`,
                          }}
                        >
                          <Icon className={`h-7 w-7 ${card.iconColor}`} />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold mb-3 text-foreground">{card.title}</h3>
                          <p className="text-muted-foreground leading-relaxed text-base">{card.description}</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── HOW IT WORKS ────────────────────────────────────────────────── */}
        <section className="w-full pt-20 sm:pt-32 pb-14 sm:pb-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12 sm:mb-20 space-y-3"
            >
              <Overline>How it works</Overline>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Three steps to private payments</h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 relative">
              <div
                className="hidden md:block absolute top-10 left-[calc(16.66%+40px)] right-[calc(16.66%+40px)] h-px"
                style={{ background: 'linear-gradient(to right, hsla(262,83%,58%,0.35), hsla(200,98%,39%,0.35))' }}
              />

              {HOW_IT_WORKS_STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <motion.div
                    key={step.number}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.15 }}
                    className="relative flex flex-col items-center text-center gap-4"
                  >
                    <div
                      className="relative z-10 w-20 h-20 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{
                        background: 'linear-gradient(135deg, hsla(262,83%,58%,0.18), hsla(200,98%,39%,0.18))',
                        border: '1px solid rgba(255,255,255,0.1)',
                        boxShadow: '0 0 32px hsla(262,83%,58%,0.15)',
                      }}
                    >
                      <Icon size={28} style={{ color: 'hsl(262,83%,70%)' }} />
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-bold tracking-[0.15em] uppercase" style={{ color: 'hsl(215,20%,55%)' }}>
                        Step {step.number}
                      </p>
                      <h3 className="text-xl font-semibold text-foreground">{step.title}</h3>
                      <p className="text-muted-foreground leading-relaxed text-sm max-w-[260px] mx-auto">{step.description}</p>
                    </div>

                    {index < HOW_IT_WORKS_STEPS.length - 1 && (
                      <div
                        className="md:hidden w-px h-10"
                        style={{ background: 'linear-gradient(to bottom, hsla(262,83%,58%,0.35), transparent)' }}
                      />
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── CTA BANNER ──────────────────────────────────────────────────── */}
        <section className="w-full py-16 md:py-28" style={{ background: 'rgba(255,255,255,0.015)', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="relative rounded-2xl md:rounded-3xl overflow-hidden p-8 sm:p-10 md:p-16 text-center max-w-3xl mx-auto"
              style={{
                background: 'linear-gradient(135deg, hsla(262,83%,58%,0.12) 0%, hsla(200,98%,39%,0.08) 100%)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ background: 'radial-gradient(ellipse at center, hsla(262,83%,58%,0.08) 0%, transparent 65%)' }}
              />
              <div className="relative z-10 space-y-6">
                <h2 className="text-3xl md:text-4xl font-bold leading-tight">
                  Ready to distribute privately?
                </h2>
                <p className="text-muted-foreground text-lg max-w-md mx-auto leading-relaxed">
                  Deploy your first confidential distribution in minutes. No code required.
                </p>
                <div className="pt-2 flex justify-center">
                  <Link href="/create" className="w-full sm:w-auto">
                    <button
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-10 py-4 rounded-xl text-base font-semibold text-white transition-all duration-200 hover:scale-[1.03] active:scale-[0.98]"
                      style={{
                        background: 'linear-gradient(135deg, hsl(262,83%,58%) 0%, hsl(200,98%,39%) 100%)',
                        boxShadow: '0 0 0 1px hsla(262,83%,58%,0.3), 0 8px 32px hsla(262,83%,58%,0.4)',
                      }}
                    >
                      Start creating
                      <ArrowRight size={18} />
                    </button>
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

      </main>

      {/* ── FOOTER ──────────────────────────────────────────────────────── */}
      <footer className="w-full" style={{ borderTop: '1px solid rgba(255,255,255,0.07)', background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(20px)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 mb-12 justify-items-center lg:justify-items-start">
            <div className="sm:col-span-2 lg:col-span-1 space-y-5 flex flex-col items-center lg:items-start text-center lg:text-left">
              <Link href="/" className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'hsla(262,83%,58%,0.2)', border: '1px solid hsla(262,83%,58%,0.3)' }}
                >
                  <Shield size={18} style={{ color: 'hsl(262,83%,70%)' }} />
                </div>
                <span
                  className="font-bold text-lg leading-none"
                  style={{
                    background: 'linear-gradient(135deg, hsl(262,83%,75%) 0%, hsl(200,98%,65%) 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  ShieldPay
                </span>
              </Link>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Private token distributions powered by Zama&apos;s Fully Homomorphic Encryption on Ethereum.
              </p>
              <div className="flex gap-2 flex-wrap">
                {['FHEVM', 'Sepolia', 'ERC-7984'].map((badge) => (
                  <span
                    key={badge}
                    className="text-xs px-2.5 py-1 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', color: 'hsl(215,20%,60%)' }}
                  >
                    {badge}
                  </span>
                ))}
              </div>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ExternalLink size={14} aria-hidden="true" />
                View on GitHub
              </a>
            </div>

            <div className="space-y-4 flex flex-col items-center lg:items-start text-center lg:text-left">
              <h4 className="text-sm font-semibold text-foreground tracking-wide">Product</h4>
              <ul className="space-y-3">
                {[
                  { label: 'Create distribution', href: '/create' },
                  { label: 'Dashboard', href: '/dashboard' },
                ].map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4 flex flex-col items-center lg:items-start text-center lg:text-left">
              <h4 className="text-sm font-semibold text-foreground tracking-wide">Resources</h4>
              <ul className="space-y-3">
                {[
                  { label: 'FHEVM Docs', href: 'https://docs.zama.ai/fhevm' },
                  { label: 'Zama Dev Program', href: 'https://zama.ai' },
                  { label: 'GitHub', href: 'https://github.com' },
                ].map((link) => (
                  <li key={link.href}>
                    <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4 flex flex-col items-center lg:items-start text-center lg:text-left">
              <h4 className="text-sm font-semibold text-foreground tracking-wide">Network</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <Activity size={14} style={{ color: 'hsl(142,76%,50%)' }} aria-hidden="true" />
                  <span className="text-sm text-muted-foreground">Sepolia Testnet</span>
                  <span
                    className="text-xs px-1.5 py-0.5 rounded font-medium"
                    style={{ background: 'hsla(142,76%,36%,0.15)', color: 'hsl(142,76%,55%)', border: '1px solid hsla(142,76%,36%,0.25)' }}
                  >
                    Live
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Built for Zama Developer Program Season 3.
                </p>
              </div>
            </div>
          </div>

          <div
            className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left"
            style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
          >
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} ShieldPay. All rights reserved.
            </p>
            <p className="text-xs" style={{ color: 'hsl(215,20%,45%)' }}>
              Powered by{' '}
              <a href="https://zama.ai" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors" style={{ color: 'hsl(262,83%,65%)' }}>
                Zama FHEVM
              </a>
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}
