'use client';

// Validates: Requirements 2.1–2.9

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { AnimatePresence, motion } from 'framer-motion';
import { Shield, ArrowLeft, Menu, X } from 'lucide-react';

// ─── Constants ────────────────────────────────────────────────────────────────

const NAV_LINKS = [
  { href: '/create', label: 'Create' },
  { href: '/dashboard', label: 'Dashboard' },
] as const;

/** Paths where the "Back to home" ghost button is shown. */
const BACK_BUTTON_PATHS = ['/create', '/dashboard'];

// ─── Navbar ───────────────────────────────────────────────────────────────────

export function Navbar() {
  const pathname = usePathname();
  const { isConnected, chain } = useAccount();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const showBackButton = BACK_BUTTON_PATHS.some((p) => pathname === p || pathname.startsWith(p + '/'));

  return (
    <header
      className="sticky top-0 z-50 backdrop-blur-2xl"
      style={{
        background: 'linear-gradient(to bottom, hsla(220,20%,8%,0.95), hsla(220,20%,8%,0.85))',
        borderBottom: '1px solid rgba(255,255,255,0.12)',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
      }}
    >
      <nav
        className="w-full h-16"
        aria-label="Main navigation"
      >
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
          {/* ── Left: wordmark + optional back button ────────────────────── */}
          <div className="flex items-center gap-2 min-w-0 shrink">
          {/* Back button — shown on /create and /dashboard */}
          {showBackButton && (
            <Link
              href="/"
              aria-label="Back to home"
              className="inline-flex items-center justify-center rounded-md transition-colors min-h-[44px] min-w-[44px] shrink-0"
              style={{ color: 'hsl(215,20%,65%)' }}
              onMouseEnter={(e) => { e.currentTarget.style.color = 'hsl(213,31%,91%)'; e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'hsl(215,20%,65%)'; e.currentTarget.style.background = 'transparent'; }}
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </Link>
          )}

          {/* ShieldPay wordmark */}
          <Link
            href="/"
            className="flex items-center gap-2.5 min-h-[44px] min-w-0 transition-all duration-200 hover:opacity-90"
            aria-label="ShieldPay — back to home"
          >
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200"
              style={{
                background: 'linear-gradient(135deg, hsla(250,90%,65%,0.25), hsla(195,100%,50%,0.15))',
                border: '1px solid hsla(250,90%,65%,0.4)',
                boxShadow: '0 0 20px hsla(250,90%,65%,0.2)',
              }}
            >
              <Shield size={18} style={{ color: 'hsl(250,90%,70%)' }} aria-hidden="true" />
            </div>
            <span
              className="font-bold text-xl leading-none truncate"
              style={{
                background: 'linear-gradient(135deg, hsl(250,90%,75%) 0%, hsl(195,100%,55%) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              ShieldPay
            </span>
          </Link>
        </div>

        {/* ── Center: desktop nav links ─────────────────────────────────── */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="px-4 min-h-[44px] inline-flex items-center rounded-md text-sm font-medium transition-colors"
              style={{
                color: pathname === href || pathname.startsWith(href + '/')
                  ? 'hsl(213,31%,91%)'
                  : 'hsl(215,20%,65%)',
                background: pathname === href || pathname.startsWith(href + '/')
                  ? 'rgba(255,255,255,0.06)'
                  : 'transparent',
              }}
              onMouseEnter={(e) => {
                if (!(pathname === href || pathname.startsWith(href + '/'))) {
                  e.currentTarget.style.color = 'hsl(213,31%,91%)';
                  e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                }
              }}
              onMouseLeave={(e) => {
                if (!(pathname === href || pathname.startsWith(href + '/'))) {
                  e.currentTarget.style.color = 'hsl(215,20%,65%)';
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              {label}
            </Link>
          ))}
        </div>

        {/* ── Right: wallet controls + hamburger ───────────────────────── */}
        <div className="flex items-center gap-3 ml-auto">
          {/* Network badge — shown when connected */}
          {isConnected && chain && (
            <span
              className="hidden sm:inline-flex items-center px-2.5 py-1 text-xs font-mono rounded-full"
              style={{
                background: 'hsla(200,98%,39%,0.12)',
                color: 'hsl(200,98%,65%)',
                border: '1px solid hsla(200,98%,39%,0.25)',
              }}
              aria-label={`Connected to ${chain.name}`}
            >
              {chain.name}
            </span>
          )}

          {/* RainbowKit ConnectButton */}
          <div
            className="rounded-xl"
            style={!isConnected ? {
              boxShadow: '0 0 0 2px hsla(262,83%,58%,0.6)',
            } : undefined}
          >
            <ConnectButton
              accountStatus="avatar"
              chainStatus="none"
              showBalance={false}
            />
          </div>

          {/* Hamburger — mobile only */}
          <button
            type="button"
            aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={drawerOpen}
            aria-controls="mobile-drawer"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center rounded-md min-h-[44px] min-w-[44px] transition-colors"
            style={{ color: 'hsl(215,20%,65%)' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = 'hsl(213,31%,91%)'; e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'hsl(215,20%,65%)'; e.currentTarget.style.background = 'transparent'; }}
          >
            {drawerOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
        </div>
        </div>
      </nav>

      {/* ── Mobile drawer ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            id="mobile-drawer"
            key="mobile-drawer"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="md:hidden px-4 py-3 flex flex-col gap-1"
            style={{
              borderTop: '1px solid rgba(255,255,255,0.08)',
              background: 'hsla(224,71%,4%,0.95)',
              backdropFilter: 'blur(20px)',
            }}
          >
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setDrawerOpen(false)}
                className="px-4 min-h-[44px] inline-flex items-center rounded-md text-sm font-medium transition-colors"
                style={{
                  color: pathname === href || pathname.startsWith(href + '/')
                    ? 'hsl(213,31%,91%)'
                    : 'hsl(215,20%,65%)',
                  background: pathname === href || pathname.startsWith(href + '/')
                    ? 'rgba(255,255,255,0.06)'
                    : 'transparent',
                }}
              >
                {label}
              </Link>
            ))}

            {isConnected && chain && (
              <span
                className="mt-1 ml-4 inline-flex w-fit items-center px-2.5 py-1 text-xs font-mono rounded-full"
                style={{
                  background: 'hsla(200,98%,39%,0.12)',
                  color: 'hsl(200,98%,65%)',
                  border: '1px solid hsla(200,98%,39%,0.25)',
                }}
              >
                {chain.name}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Navbar;
