'use client';

import { useEffect, useState } from 'react';
import { APP_NAME } from '@/lib/branding';

const SESSION_KEY = 'emis_splash_shown';

/** Static files served from /public/logo. */
const SPLASH_ICON = '/logo/pouyan-icon.png';
const SPLASH_LOGO = '/logo/pouyan-logo-dark.png';

/**
 * Brand splash on the first hard load of a browser session.
 * Uses the static Pouyan images from /public/logo only.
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
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={SPLASH_ICON}
            alt=""
            width={96}
            height={96}
            className="h-20 w-20 object-contain sm:h-24 sm:w-24"
            decoding="async"
            fetchPriority="high"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={SPLASH_LOGO}
            alt={APP_NAME}
            width={360}
            height={120}
            className="h-[4.5rem] w-auto max-w-[min(22rem,calc(100vw-5rem))] object-contain sm:h-[5.25rem]"
            decoding="async"
            fetchPriority="high"
          />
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
