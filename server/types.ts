export type McaVerificationStatus =
  | 'verified'
  | 'not_found'
  | 'not_configured'
  | 'unavailable'
  | 'error';

export type McaProviderName = 'api-setu' | 'custom';

export interface McaEntityDetails {
  companyName: string | null;
  cinOrLlpin: string;
  registrationStatus: string | null;
  registrationDate: string | null;
  companyCategory: string | null;
  companyClass: string | null;
  rocCode: string | null;
  state: string | null;
  registeredAddress: string | null;
  authorizedCapital: string | null;
  paidUpCapital: string | null;
  lastUpdated: string | null;
}

export interface McaVerificationResponse {
  identifier: string;
  kind: 'CIN' | 'LLPIN' | 'INVALID';
  status: McaVerificationStatus;
  /** True ONLY when returned by a real configured upstream provider */
  isLiveVerification: boolean;
  /** Populated only when status === 'verified' */
  entity: McaEntityDetails | null;
  /** Human-readable safe message (never contains credentials or raw stack traces) */
  message: string;
  /** Provider identifier (non-secret) */
  provider: McaProviderName | null;
  /** ISO-8601 timestamp */
  checkedAt: string;
  /** Whether response was served from server-side TTL cache */
  cached: boolean;
}

export interface McaServerConfig {
  enabled: boolean;
  provider: McaProviderName;
  baseUrl: string;
  cinPathTemplate: string;
  llpinPathTemplate: string;
  apiKey: string;
  clientId: string;
  apiKeyHeader: string;
  clientIdHeader: string;
  timeoutMs: number;
  maxRetries: number;
  cacheTtlMs: number;
  cacheMaxEntries: number;
  rateLimitWindowMs: number;
  rateLimitMax: number;
  maxBatchSize: number;
  port: number;
  allowedOrigin: string;
}

export interface McaProviderResult {
  status: Exclude<McaVerificationStatus, 'not_configured'>;
  entity: McaEntityDetails | null;
  message: string;
  /** Hint indicating transient failure eligible for retry */
  retryable?: boolean;
  /** Whether the response actually came from a live provider call */
  isLiveVerification: boolean;
}

export interface McaProviderAdapter {
  readonly name: McaProviderName;
  verify(
    identifier: string,
    kind: 'CIN' | 'LLPIN',
    fetchImpl: typeof fetch,
  ): Promise<McaProviderResult>;
}
