import { describe, expect, it, vi } from 'vitest';
import { TtlCache } from '../cache';
import { loadMcaConfig } from '../config';
import { McaVerificationService } from '../mcaService';
import { SlidingWindowRateLimiter } from '../rateLimiter';

/**
 * NOTE: All tests below use MOCKED fetch responses only.
 * They validate server-side architecture, normalization, retries, caching,
 * rate limiting, and secret safety — they do NOT represent live MCA verification.
 */
describe('MCA server-side verification service (mocked provider)', () => {
  it('stays disabled by default and returns not_configured without calling fetch', async () => {
    const fetchMock = vi.fn();
    const config = loadMcaConfig({});
    expect(config.enabled).toBe(false);

    const service = new McaVerificationService(config, { fetchImpl: fetchMock });
    expect(service.getServiceStatus().configured).toBe(false);

    const res = await service.verifyOne('L22210MH1995PLC084781');
    expect(res.status).toBe('not_configured');
    expect(res.isLiveVerification).toBe(false);
    expect(res.entity).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects non-HTTPS non-local base URLs and stays disabled if credentials are missing', () => {
    expect(
      loadMcaConfig({
        MCA_API_ENABLED: 'true',
        MCA_API_BASE_URL: 'http://insecure.example.com',
        MCA_API_KEY: 'secret-key',
      }).enabled,
    ).toBe(false);

    expect(
      loadMcaConfig({
        MCA_API_ENABLED: 'true',
        MCA_API_BASE_URL: 'https://apisetu.gov.in/mca/v1',
        MCA_API_KEY: '',
      }).enabled,
    ).toBe(false);
  });

  it('rejects structurally invalid identifiers before making any upstream call', async () => {
    const fetchMock = vi.fn();
    const config = loadMcaConfig({
      MCA_API_ENABLED: 'true',
      MCA_API_PROVIDER: 'api-setu',
      MCA_API_BASE_URL: 'https://apisetu.gov.in/mca/v1',
      MCA_API_KEY: 'test-only-key',
    });

    const service = new McaVerificationService(config, {
      fetchImpl: fetchMock,
      retryDelayMs: 0,
    });
    const res = await service.verifyOne('INVALID_CIN_VALUE');
    expect(res.status).toBe('error');
    expect(res.isLiveVerification).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('normalizes a mocked verified response and caches subsequent lookups', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          CompanyName: 'Example Test Corp Limited',
          CIN: 'L22210MH1995PLC084781',
          Status: 'Active',
          RegistrationDate: '1995-01-19',
          Category: 'Company limited by Shares',
          Class: 'Public',
          State: 'Maharashtra',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const config = loadMcaConfig({
      MCA_API_ENABLED: 'true',
      MCA_API_PROVIDER: 'api-setu',
      MCA_API_BASE_URL: 'https://apisetu.gov.in/mca/v1',
      MCA_API_KEY: 'mock-secret-never-return',
      MCA_CLIENT_ID: 'mock-client-id',
    });

    const service = new McaVerificationService(config, {
      fetchImpl: fetchMock,
      retryDelayMs: 0,
    });

    const first = await service.verifyOne('l22210mh1995plc084781');
    expect(first.status).toBe('verified');
    expect(first.cached).toBe(false);
    expect(first.isLiveVerification).toBe(true);
    expect(first.entity?.companyName).toBe('Example Test Corp Limited');
    expect(first.entity?.registrationStatus).toBe('Active');
    expect(JSON.stringify(first)).not.toContain('mock-secret-never-return');

    const second = await service.verifyOne('L22210MH1995PLC084781');
    expect(second.status).toBe('verified');
    expect(second.cached).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('handles 404 as not_found without retrying, and 401 without leaking secrets', async () => {
    const config = loadMcaConfig({
      MCA_API_ENABLED: 'true',
      MCA_API_BASE_URL: 'https://api.example.com/v1',
      MCA_API_KEY: 'super-secret-value',
      MCA_MAX_RETRIES: '2',
    });

    const notFoundFetch = vi
      .fn()
      .mockResolvedValue(new Response('{}', { status: 404 }));
    const notFoundService = new McaVerificationService(config, {
      fetchImpl: notFoundFetch,
      retryDelayMs: 0,
    });
    const nf = await notFoundService.verifyOne('U72900DL2019OPC345678');
    expect(nf.status).toBe('not_found');
    expect(notFoundFetch).toHaveBeenCalledTimes(1);

    const authFailFetch = vi
      .fn()
      .mockResolvedValue(
        new Response('invalid key super-secret-value', { status: 401 }),
      );
    const authService = new McaVerificationService(config, {
      fetchImpl: authFailFetch,
      retryDelayMs: 0,
    });
    const af = await authService.verifyOne('U72900DL2019OPC345678');
    expect(af.status).toBe('error');
    expect(af.message).not.toContain('super-secret-value');
    expect(authFailFetch).toHaveBeenCalledTimes(1);
  });

  it('retries transient 502 responses up to maxRetries and returns unavailable on exhaustion', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response('', { status: 502 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ CompanyName: 'Recovered Co', Status: 'Active' }), {
          status: 200,
        }),
      );

    const config = loadMcaConfig({
      MCA_API_ENABLED: 'true',
      MCA_API_BASE_URL: 'https://api.example.com/v1',
      MCA_API_KEY: 'mock-key',
      MCA_MAX_RETRIES: '2',
    });

    const service = new McaVerificationService(config, {
      fetchImpl: fetchMock,
      retryDelayMs: 0,
    });

    const recovered = await service.verifyOne('L85110KA1981PLC013115');
    expect(recovered.status).toBe('verified');
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const downFetch = vi.fn().mockResolvedValue(new Response('', { status: 503 }));
    const downService = new McaVerificationService(config, {
      fetchImpl: downFetch,
      retryDelayMs: 0,
    });
    const unavailable = await downService.verifyOne('U40100DL1975GOI007966');
    expect(unavailable.status).toBe('unavailable');
    expect(downFetch).toHaveBeenCalledTimes(3);
  });

  it('returns unavailable for LLPIN when no LLPIN endpoint path is configured', async () => {
    const fetchMock = vi.fn();
    const config = loadMcaConfig({
      MCA_API_ENABLED: 'true',
      MCA_API_BASE_URL: 'https://apisetu.gov.in/mca/v1',
      MCA_API_KEY: 'mock-key',
      MCA_API_LLPIN_PATH: '',
    });

    const service = new McaVerificationService(config, {
      fetchImpl: fetchMock,
      retryDelayMs: 0,
    });
    const res = await service.verifyOne('AAA-0001');
    expect(res.status).toBe('unavailable');
    expect(res.isLiveVerification).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('enforces bounded TTL cache expiry and sliding-window rate limits', () => {
    const cache = new TtlCache<string>(1000, 2);
    cache.set('a', '1', 100);
    cache.set('b', '2', 100);
    cache.set('c', '3', 100); // evicts oldest ('a')
    expect(cache.get('a', 200)).toBeNull();
    expect(cache.get('b', 200)).toBe('2');
    expect(cache.get('c', 1200)).toBeNull(); // expired

    const limiter = new SlidingWindowRateLimiter(1000, 2);
    expect(limiter.check('127.0.0.1', 0).allowed).toBe(true);
    expect(limiter.check('127.0.0.1', 100).allowed).toBe(true);
    const blocked = limiter.check('127.0.0.1', 200);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
    expect(limiter.check('127.0.0.1', 1100).allowed).toBe(true);
  });
});
