'use client';

/**
 * Small in-memory cache for same-origin API GETs.
 *
 * Pages fetch their data in client effects. Without a cache every sidebar click
 * waits for a fresh round trip, so previously visited pages feel slow. Serving
 * the last response immediately and revalidating in the background makes
 * navigation instant while keeping data at most one TTL old. Mutations clear
 * the cache, so a saved form never shows stale records.
 */

export const API_MUTATED_EVENT = 'emis:api-mutated';

const TTL_MS = 60_000;
const SLOW_MS = 3_000;
const MAX_ENTRIES = 60;
const MAX_BODY_BYTES = 2_000_000;

/** Auth, permissions, notifications, chat, and analytics must never be stale. */
const NO_CACHE = /\/api\/(?:auth\/|abilities|ai\/status|analytics\/|notifications|messaging\/|login-history)/i;
const NO_INVALIDATE = /\/api\/(?:auth\/sync|analytics\/)/i;

type CacheEntry = {
  at: number;
  body: string;
  status: number;
  statusText: string;
  contentType: string;
};

const cache = new Map<string, CacheEntry>();
const revalidating = new Map<string, Promise<void>>();

declare global {
  interface Window {
    __emisFetchCache?: boolean;
  }
}

function urlOf(input: RequestInfo | URL): string {
  try {
    if (typeof input === 'string') return input;
    if (input instanceof URL) return input.href;
    return input.url;
  } catch {
    return '';
  }
}

function isCacheableApiGet(url: string) {
  return url.includes('/api/') && !NO_CACHE.test(url);
}

function toResponse(entry: CacheEntry) {
  return new Response(entry.body, {
    status: entry.status,
    statusText: entry.statusText,
    headers: { 'content-type': entry.contentType },
  });
}

async function store(url: string, response: Response) {
  if (!response.ok) return;
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) return;
  const body = await response.clone().text();
  if (body.length > MAX_BODY_BYTES) return;
  cache.set(url, {
    at: Date.now(),
    body,
    status: response.status,
    statusText: response.statusText,
    contentType,
  });
  if (cache.size > MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
}

function revalidate(url: string, input: RequestInfo | URL, init: RequestInit | undefined, original: typeof fetch) {
  const pending = revalidating.get(url);
  if (pending) return pending;
  const task = (async () => {
    try {
      const { signal: _signal, ...rest } = init ?? {};
      const response = await original(input, rest);
      await store(url, response);
    } catch {
      /* keep serving the cached copy */
    } finally {
      revalidating.delete(url);
    }
  })();
  revalidating.set(url, task);
  return task;
}

export function invalidateClientCache() {
  cache.clear();
}

export function installClientFetchCache() {
  if (typeof window === 'undefined' || window.__emisFetchCache) return;
  window.__emisFetchCache = true;

  const original = window.fetch.bind(window);

  /** Dev-only breadcrumb so slow endpoints show up in the browser console. */
  const timed = async (run: () => Promise<Response>, url: string) => {
    if (process.env.NODE_ENV === 'production') return run();
    const started = performance.now();
    const response = await run();
    const elapsed = performance.now() - started;
    if (elapsed > SLOW_MS) {
      console.warn(`[slow-fetch] ${Math.round(elapsed)}ms ${url}`);
    }
    return response;
  };

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const method = (init?.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
    const url = urlOf(input);

    if (method === 'GET' && url && isCacheableApiGet(url)) {
      const cached = cache.get(url);
      if (cached && Date.now() - cached.at < TTL_MS) {
        void revalidate(url, input, init, original);
        return toResponse(cached);
      }
      const response = await timed(() => original(input, init), url);
      await store(url, response);
      return response;
    }

    const response = await timed(() => original(input, init), url);
    if (
      url &&
      url.includes('/api/') &&
      method !== 'GET' &&
      method !== 'HEAD' &&
      response.ok &&
      !NO_INVALIDATE.test(url)
    ) {
      cache.clear();
      window.dispatchEvent(new CustomEvent(API_MUTATED_EVENT));
    }
    return response;
  };
}
