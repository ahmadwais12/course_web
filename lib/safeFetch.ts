/**
 * Thrown by {@link safeFetch} when the browser is offline. Because the request
 * is rejected before `fetch` is called, no network traffic leaves the browser.
 */
export class OfflineError extends Error {
  constructor(message = 'You are offline. The request was not sent.') {
    super(message);
    this.name = 'OfflineError';
  }
}

/** True only in the browser, when `navigator.onLine` reports no connection. */
export function isOffline(): boolean {
  return typeof window !== 'undefined' && !navigator.onLine;
}

/**
 * Drop-in replacement for `fetch` that short-circuits with an {@link OfflineError}
 * when the device has no connection, guaranteeing zero network requests.
 */
export async function safeFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  if (isOffline()) {
    throw new OfflineError();
  }
  return fetch(input, init);
}

export default safeFetch;
