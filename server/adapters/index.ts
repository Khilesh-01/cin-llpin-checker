import type { McaProviderAdapter, McaServerConfig } from '../types';
import { createConfigurableAdapter } from './configurableAdapter';

/**
 * Resolves the active MCA verification provider adapter.
 *
 * - `api-setu`: Follows the documented API Setu MCA collection path structure
 *   (`GET /mca/v1/companies/{cin}` with `X-API-KEY` + `Client-ID`).
 *   NOTE: Requires approved consumer onboarding on https://apisetu.gov.in/.
 *   LLPIN endpoint path must be supplied explicitly via MCA_API_LLPIN_PATH once
 *   confirmed for your account/plan.
 *
 * - `custom`: Generic adapter for any authorized third-party compliance provider
 *   configured strictly through server-side environment variables.
 */
export function resolveMcaAdapter(config: McaServerConfig): McaProviderAdapter | null {
  if (!config.enabled) {
    return null;
  }

  return createConfigurableAdapter(config);
}
