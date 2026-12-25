import type { McaProviderName, McaServerConfig } from './types';

function parsePositiveInt(raw: string | undefined, fallback: number, min: number, max: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < min) return fallback;
  return Math.min(parsed, max);
}

function parseProvider(raw: string | undefined): McaProviderName {
  if (raw === 'api-setu') return 'api-setu';
  return 'custom';
}

function isAllowedBaseUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'https:') return true;
    // Allow plain HTTP only for local testing
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function loadMcaConfig(env: Record<string, string | undefined> = process.env): McaServerConfig {
  const provider = parseProvider(env.MCA_API_PROVIDER);
  const rawBaseUrl = (env.MCA_API_BASE_URL ?? '').trim().replace(/\/+$/, '');
  const baseUrl = isAllowedBaseUrl(rawBaseUrl) ? rawBaseUrl : '';
  const apiKey = (env.MCA_API_KEY ?? '').trim();
  const enabledFlag = (env.MCA_API_ENABLED ?? 'false').trim().toLowerCase() === 'true';

  // Fail closed: remain disabled unless explicitly enabled AND base URL + key are present.
  const enabled = enabledFlag && baseUrl.length > 0 && apiKey.length > 0;

  return {
    enabled,
    provider,
    baseUrl,
    cinPathTemplate: (env.MCA_API_CIN_PATH ?? '/companies/{identifier}').trim() || '/companies/{identifier}',
    llpinPathTemplate: (env.MCA_API_LLPIN_PATH ?? '').trim(),
    apiKey,
    clientId: (env.MCA_CLIENT_ID ?? '').trim(),
    apiKeyHeader: (env.MCA_API_KEY_HEADER ?? 'X-API-KEY').trim() || 'X-API-KEY',
    clientIdHeader: (env.MCA_CLIENT_ID_HEADER ?? 'Client-ID').trim() || 'Client-ID',
    timeoutMs: parsePositiveInt(env.MCA_TIMEOUT_MS, 8000, 500, 30000),
    maxRetries: parsePositiveInt(env.MCA_MAX_RETRIES, 2, 0, 4),
    cacheTtlMs: parsePositiveInt(env.MCA_CACHE_TTL_MS, 300_000, 0, 86_400_000),
    cacheMaxEntries: parsePositiveInt(env.MCA_CACHE_MAX_ENTRIES, 500, 10, 10_000),
    rateLimitWindowMs: parsePositiveInt(env.MCA_RATE_LIMIT_WINDOW_MS, 60_000, 1000, 3_600_000),
    rateLimitMax: parsePositiveInt(env.MCA_RATE_LIMIT_MAX, 30, 1, 1000),
    maxBatchSize: parsePositiveInt(env.MCA_MAX_BATCH_SIZE, 25, 1, 100),
    port: parsePositiveInt(env.MCA_PORT, 8787, 1, 65535),
    allowedOrigin: (env.MCA_ALLOWED_ORIGIN ?? 'http://localhost:5173').trim(),
  };
}
