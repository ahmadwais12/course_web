'use client';

import { useEffect, useState } from 'react';
import BrandLogo from '@/components/BrandLogo';
import { APP_NAME } from '@/lib/branding';

const SESSION_KEY = 'emis_splash_shown';

/**
 * Brand splash on the first hard load of a browser session.
 * Refreshes and in-app routing afterwards skip it so pages paint immediately.
 */
export default function SplashScreen() {
  const [fading, setFading] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(SESSION_KEY)) {
        setRemoved(true);
        return;
      }
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      /* private mode — still show once per load */
    }

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fadeAt = reduce ? 280 : 1400;
    const removeAt = reduce ? 520 : 1900;
    const fadeTimer = window.setTimeout(() => setFading(true), fadeAt);
    const removeTimer = window.setTimeout(() => setRemoved(true), removeAt);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  if (removed) return null;

  return (
    <div
      aria-hidden={fading}
      className={`df-splash ${fading ? 'df-splash--out' : ''}`}
    >
      <div className="df-splash__mesh" aria-hidden />
      <div className="df-splash__grid" aria-hidden />
      <div className="df-splash__beam" aria-hidden />

      <div className="df-splash__stage">
        <div className="df-splash__mark">
          <BrandLogo size={64} showName={false} themeOverride="dark" />
        </div>

        <div className="df-splash__copy">
          <h1 className="sr-only">{APP_NAME}</h1>
          <p className="df-splash__tag">Institute operations, ready when you are</p>
        </div>

        <div className="df-splash__bar" role="progressbar" aria-label="Loading">
          <span />
        </div>
      </div>
    </div>
  );
}
