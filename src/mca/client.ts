import type { McaVerificationResult } from './types';

export function getMcaProxyUrl(): string {
  const raw = (import.meta.env.VITE_MCA_PROXY_URL as string | undefined) ?? '';
  return raw.trim().replace(/\/+$/, '');
}

export function buildNotConfiguredResult(identifier: string): McaVerificationResult {
  return {
    identifier,
    status: 'not_configured',
    isLiveVerification: false,
    entity: null,
    message:
      'Official MCA API verification is not configured. Structural validation only.',
    provider: null,
    checkedAt: new Date().toISOString(),
    cached: false,
  };
}

/**
 * Calls the optional server-side MCA verification proxy (`VITE_MCA_PROXY_URL`).
 * Contains NO credentials or upstream URLs — never exposes API keys client-side.
 * Gracefully falls back to `not_configured` when no proxy URL is configured,
 * and `unavailable` if the proxy cannot be reached.
 */
export async function verifyBatchWithMcaProxy(
  identifiers: string[],
  options: {
    proxyUrl?: string;
    fetchImpl?: typeof fetch;
    timeoutMs?: number;
  } = {},
): Promise<Map<string, McaVerificationResult>> {
  const uniqueIds = Array.from(new Set(identifiers.filter((id) => id.trim().length > 0)));
  const map = new Map<string, McaVerificationResult>();

  if (uniqueIds.length === 0) {
    return map;
  }

  const proxyUrl = (options.proxyUrl ?? getMcaProxyUrl()).trim().replace(/\/+$/, '');
  if (!proxyUrl) {
    for (const id of uniqueIds) {
      map.set(id, buildNotConfiguredResult(id));
    }
    return map;
  }

  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? 12_000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(`${proxyUrl}/api/mca/verify-batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ identifiers: uniqueIds }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const status = response.status === 429 || response.status >= 500 ? 'unavailable' : 'error';
      const message =
        response.status === 429
          ? 'MCA verification proxy rate limit reached. Try again shortly.'
          : response.status >= 500
            ? 'MCA verification service is temporarily unavailable.'
            : `MCA verification request failed (HTTP ${response.status}).`;

      for (const id of uniqueIds) {
        map.set(id, {
          identifier: id,
          status,
          isLiveVerification: false,
          entity: null,
          message,
          provider: null,
          checkedAt: new Date().toISOString(),
          cached: false,
        });
      }
      return map;
    }

    const payload = (await response.json()) as {
      results?: McaVerificationResult[];
    };

    const returned = Array.isArray(payload.results) ? payload.results : [];
    for (const item of returned) {
      if (item && typeof item.identifier === 'string') {
        map.set(item.identifier, item);
      }
    }

    // Ensure every requested identifier gets a deterministic status
    for (const id of uniqueIds) {
      if (!map.has(id)) {
        map.set(id, {
          identifier: id,
          status: 'unavailable',
          isLiveVerification: false,
          entity: null,
          message: 'Identifier exceeded server batch limit; try verifying in smaller batches.',
          provider: null,
          checkedAt: new Date().toISOString(),
          cached: false,
        });
      }
    }

    return map;
  } catch (err) {
    const isAbort =
      err instanceof Error && (err.name === 'AbortError' || err.message.includes('abort'));
    for (const id of uniqueIds) {
      map.set(id, {
        identifier: id,
        status: 'unavailable',
        isLiveVerification: false,
        entity: null,
        message: isAbort
          ? 'MCA verification proxy request timed out.'
          : 'Unable to reach MCA verification proxy server.',
        provider: null,
        checkedAt: new Date().toISOString(),
        cached: false,
      });
    }
    return map;
  } finally {
    clearTimeout(timer);
  }
}
