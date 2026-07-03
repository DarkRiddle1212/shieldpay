'use client';

import { useEffect, useState } from 'react';

/**
 * useMediaQuery — subscribes to a CSS media query and returns whether it matches.
 *
 * SSR-safe: returns `false` on the server (no `window`).
 * Cleans up the event listener on unmount.
 *
 * Validates: Requirements 2.7, 20.5
 *
 * @param query  A valid CSS media query string, e.g. "(max-width: 767px)"
 * @returns      `true` when the query matches, `false` otherwise
 */
export function useMediaQuery(query: string): boolean {
  // SSR-safe initialiser: window is not defined on the server
  const getMatches = (): boolean => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(query).matches;
  };

  const [matches, setMatches] = useState<boolean>(getMatches);

  useEffect(() => {
    // Re-check SSR safety inside the effect (runs only on the client)
    if (typeof window === 'undefined') return;

    const mediaQueryList = window.matchMedia(query);

    // Sync state with the current match value when query changes
    setMatches(mediaQueryList.matches);

    const handleChange = (event: MediaQueryListEvent): void => {
      setMatches(event.matches);
    };

    mediaQueryList.addEventListener('change', handleChange);

    // Cleanup: remove listener on unmount or when query changes
    return () => {
      mediaQueryList.removeEventListener('change', handleChange);
    };
  }, [query]);

  return matches;
}
