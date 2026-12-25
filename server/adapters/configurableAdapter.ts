import type { McaEntityDetails, McaProviderAdapter, McaProviderResult, McaServerConfig } from '../types';

function readString(obj: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
    if (typeof val === 'number' && Number.isFinite(val)) {
      return String(val);
    }
  }
  return null;
}

/**
 * Normalizes known fields from common MCA/API Setu/authorized-provider payloads
 * without inventing missing attributes or fabricating unverified data.
 */
export function normalizeEntityPayload(
  identifier: string,
  payload: unknown,
): McaEntityDetails | null {
  if (!payload || typeof payload !== 'object') return null;

  const root = payload as Record<string, unknown>;
  const nested =
    (root.data && typeof root.data === 'object' ? (root.data as Record<string, unknown>) : null) ??
    (root.company && typeof root.company === 'object'
      ? (root.company as Record<string, unknown>)
      : null) ??
    root;

  const companyName = readString(nested, [
    'companyName',
    'CompanyName',
    'company_name',
    'llpName',
    'llp_name',
    'name',
  ]);
  const status = readString(nested, [
    'status',
    'Status',
    'companyStatus',
    'company_status',
    'llpStatus',
    'llp_status',
  ]);

  if (!companyName && !status) {
    return null;
  }

  return {
    companyName,
    cinOrLlpin:
      readString(nested, ['cin', 'CIN', 'llpin', 'LLPIN', 'cinOrLlpin']) ?? identifier,
    registrationStatus: status,
    registrationDate: readString(nested, [
      'registrationDate',
      'RegistrationDate',
      'dateOfIncorporation',
      'date_of_incorporation',
      'incorporationDate',
    ]),
    companyCategory: readString(nested, [
      'category',
      'Category',
      'companyCategory',
      'company_category',
    ]),
    companyClass: readString(nested, [
      'class',
      'Class',
      'companyClass',
      'classOfCompany',
      'class_of_company',
    ]),
    rocCode: readString(nested, ['rocCode', 'roc_code', 'roc', 'ROC']),
    state: readString(nested, ['state', 'State', 'registeredState']),
    registeredAddress: readString(nested, [
      'registeredAddress',
      'RegisteredAddress',
      'registered_address',
      'address',
    ]),
    authorizedCapital: readString(nested, [
      'authorizedCapital',
      'AuthorizedCapital',
      'authorised_capital',
      'authorized_capital',
    ]),
    paidUpCapital: readString(nested, [
      'paidUpCapital',
      'PaidUpCapital',
      'paid_up_capital',
    ]),
    lastUpdated: readString(nested, ['lastUpdated', 'last_updated', 'updatedAt']),
  };
}

export function buildProviderUrl(
  baseUrl: string,
  pathTemplate: string,
  identifier: string,
): string | null {
  if (!pathTemplate) return null;
  const safePath = pathTemplate.startsWith('/') ? pathTemplate : `/${pathTemplate}`;
  const encodedId = encodeURIComponent(identifier);
  return `${baseUrl}${safePath.replace('{identifier}', encodedId)}`;
}

/**
 * Shared HTTP adapter used by both `custom` and `api-setu` providers.
 * Enforces request timeouts, safe error messages (never leaking secrets or raw
 * upstream bodies), and clear transient-vs-terminal status classification.
 */
export function createConfigurableAdapter(config: McaServerConfig): McaProviderAdapter {
  return {
    name: config.provider,

    async verify(identifier, kind, fetchImpl): Promise<McaProviderResult> {
      const template =
        kind === 'CIN' ? config.cinPathTemplate : config.llpinPathTemplate;

      const url = buildProviderUrl(config.baseUrl, template, identifier);
      if (!url) {
        return {
          status: 'unavailable',
          entity: null,
          message: `No ${kind} verification endpoint is configured for provider "${config.provider}".`,
          retryable: false,
          isLiveVerification: false,
        };
      }

      const headers: Record<string, string> = {
        Accept: 'application/json',
        [config.apiKeyHeader]: config.apiKey,
      };
      if (config.clientId) {
        headers[config.clientIdHeader] = config.clientId;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), config.timeoutMs);

      try {
        const res = await fetchImpl(url, {
          method: 'GET',
          headers,
          signal: controller.signal,
        });

        if (res.status === 404) {
          return {
            status: 'not_found',
            entity: null,
            message: 'No matching entity found in the configured MCA verification source.',
            retryable: false,
            isLiveVerification: true,
          };
        }

        if (res.status === 401 || res.status === 403) {
          return {
            status: 'error',
            entity: null,
            message: 'MCA verification provider rejected authentication credentials.',
            retryable: false,
            isLiveVerification: false,
          };
        }

        if (res.status === 429 || res.status >= 500) {
          return {
            status: 'unavailable',
            entity: null,
            message: `MCA verification provider is temporarily unavailable (HTTP ${res.status}).`,
            retryable: true,
            isLiveVerification: false,
          };
        }

        if (!res.ok) {
          return {
            status: 'error',
            entity: null,
            message: `MCA verification request failed (HTTP ${res.status}).`,
            retryable: false,
            isLiveVerification: false,
          };
        }

        const body: unknown = await res.json();
        const entity = normalizeEntityPayload(identifier, body);
        if (!entity) {
          return {
            status: 'error',
            entity: null,
            message: 'Provider returned an unrecognized response schema; update adapter mapping.',
            retryable: false,
            isLiveVerification: false,
          };
        }

        return {
          status: 'verified',
          entity,
          message: 'Official record returned by configured verification provider.',
          retryable: false,
          isLiveVerification: true,
        };
      } catch (err) {
        const isAbort =
          err instanceof Error && (err.name === 'AbortError' || err.message.includes('abort'));
        return {
          status: 'unavailable',
          entity: null,
          message: isAbort
            ? `MCA verification timed out after ${config.timeoutMs}ms.`
            : 'Unable to reach the configured MCA verification provider.',
          retryable: true,
          isLiveVerification: false,
        };
      } finally {
        clearTimeout(timeoutId);
      }
    },
  };
}
