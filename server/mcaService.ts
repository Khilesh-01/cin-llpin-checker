import { validateIdentifier } from '../src/validation';
import { resolveMcaAdapter } from './adapters';
import { TtlCache } from './cache';
import type {
  McaProviderAdapter,
  McaServerConfig,
  McaVerificationResponse,
} from './types';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface McaServiceDependencies {
  fetchImpl?: typeof fetch;
  adapterOverride?: McaProviderAdapter | null;
  retryDelayMs?: number;
}

/**
 * Server-side MCA Verification Service.
 *
 * Follows the strict 8-step verification contract:
 * 1. Validate structure locally using the shared validation engine.
 * 2. Reject malformed identifiers immediately without calling upstream APIs.
 * 3. Check whether official MCA integration is configured.
 * 4. Check bounded TTL cache.
 * 5. Invoke provider adapter with timeout & safe exponential retries (transient only).
 * 6. Normalize response into McaVerificationResponse (never exposing secrets).
 * 7. Fall back gracefully when unconfigured/unavailable.
 * 8. Never present structural validity as official MCA verification.
 */
export class McaVerificationService {
  private readonly cache: TtlCache<McaVerificationResponse>;
  private readonly adapter: McaProviderAdapter | null;
  private readonly fetchImpl: typeof fetch;
  private readonly retryDelayMs: number;

  constructor(
    private readonly config: McaServerConfig,
    deps: McaServiceDependencies = {},
  ) {
    this.cache = new TtlCache<McaVerificationResponse>(
      config.cacheTtlMs,
      config.cacheMaxEntries,
    );
    this.adapter =
      deps.adapterOverride !== undefined
        ? deps.adapterOverride
        : resolveMcaAdapter(config);
    this.fetchImpl = deps.fetchImpl ?? globalThis.fetch;
    this.retryDelayMs = deps.retryDelayMs ?? 300;
  }

  getServiceStatus() {
    return {
      configured: this.config.enabled && this.adapter !== null,
      provider: this.config.enabled ? this.config.provider : null,
      supportsCin: this.config.enabled && this.config.cinPathTemplate.length > 0,
      supportsLlpin: this.config.enabled && this.config.llpinPathTemplate.length > 0,
      maxBatchSize: this.config.maxBatchSize,
    };
  }

  async verifyOne(rawInput: string): Promise<McaVerificationResponse> {
    const structural = validateIdentifier(rawInput);
    const checkedAt = new Date().toISOString();

    // Steps 1 & 2: Reject malformed identifiers locally — zero upstream requests
    if (!structural.isValid || (structural.kind !== 'CIN' && structural.kind !== 'LLPIN')) {
      return {
        identifier: structural.normalized || structural.trimmed,
        kind: structural.kind,
        status: 'error',
        isLiveVerification: false,
        entity: null,
        message:
          structural.errors[0]?.message ??
          'Identifier failed structural validation; MCA lookup skipped.',
        provider: null,
        checkedAt,
        cached: false,
      };
    }

    // Step 3: Graceful fallback when disabled or credentials are missing
    if (!this.config.enabled || !this.adapter) {
      return {
        identifier: structural.normalized,
        kind: structural.kind,
        status: 'not_configured',
        isLiveVerification: false,
        entity: null,
        message:
          'Official MCA API verification is not configured on the server. Structural validation only.',
        provider: null,
        checkedAt,
        cached: false,
      };
    }

    // Step 4: Bounded TTL cache lookup
    const cacheKey = `${this.adapter.name}:${structural.kind}:${structural.normalized}`;
    const cached = this.cache.get(cacheKey);
    if (cached) {
      return { ...cached, cached: true };
    }

    // Step 5: Invoke provider adapter with safe retries on transient errors only
    let attempt = 0;
    let lastResult = await this.adapter.verify(
      structural.normalized,
      structural.kind,
      this.fetchImpl,
    );

    while (lastResult.retryable && attempt < this.config.maxRetries) {
      attempt += 1;
      const delay = this.retryDelayMs * Math.pow(2, attempt - 1);
      if (delay > 0) await sleep(delay);
      lastResult = await this.adapter.verify(
        structural.normalized,
        structural.kind,
        this.fetchImpl,
      );
    }

    const response: McaVerificationResponse = {
      identifier: structural.normalized,
      kind: structural.kind,
      status: lastResult.status,
      isLiveVerification: lastResult.isLiveVerification,
      entity: lastResult.entity,
      message: lastResult.message,
      provider: this.adapter.name,
      checkedAt: new Date().toISOString(),
      cached: false,
    };

    // Cache only conclusive outcomes (verified / not_found)
    if (response.status === 'verified' || response.status === 'not_found') {
      this.cache.set(cacheKey, response);
    }

    return response;
  }

  async verifyBatch(inputs: string[]): Promise<{
    results: McaVerificationResponse[];
    truncated: boolean;
  }> {
    const truncated = inputs.length > this.config.maxBatchSize;
    const sliced = truncated ? inputs.slice(0, this.config.maxBatchSize) : inputs;
    const results: McaVerificationResponse[] = [];

    for (const item of sliced) {
      results.push(await this.verifyOne(item));
    }

    return { results, truncated };
  }
}
