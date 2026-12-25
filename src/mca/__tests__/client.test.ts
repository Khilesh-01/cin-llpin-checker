import { describe, expect, it, vi } from 'vitest';
import { verifyBatchWithMcaProxy } from '../client';

describe('Frontend MCA proxy client (mocked)', () => {
  it('gracefully returns not_configured without making any network call when proxy URL is empty', async () => {
    const fetchMock = vi.fn();
    const result = await verifyBatchWithMcaProxy(['L22210MH1995PLC084781'], {
      proxyUrl: '',
      fetchImpl: fetchMock,
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.get('L22210MH1995PLC084781')?.status).toBe('not_configured');
  });

  it('maps mocked proxy results and falls back to unavailable when unreachable', async () => {
    const okFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          results: [
            {
              identifier: 'L22210MH1995PLC084781',
              status: 'verified',
              isLiveVerification: true,
              entity: {
                companyName: 'Mocked Entity Ltd',
                cinOrLlpin: 'L22210MH1995PLC084781',
                registrationStatus: 'Active',
                registrationDate: null,
                companyCategory: null,
                companyClass: null,
                rocCode: null,
                state: null,
                registeredAddress: null,
                authorizedCapital: null,
                paidUpCapital: null,
                lastUpdated: null,
              },
              message: 'Mocked verification response',
              provider: 'custom',
              checkedAt: '2026-12-25T00:00:00.000Z',
              cached: false,
            },
          ],
        }),
        { status: 200 },
      ),
    );

    const verifiedMap = await verifyBatchWithMcaProxy(['L22210MH1995PLC084781'], {
      proxyUrl: 'http://localhost:8787',
      fetchImpl: okFetch,
    });
    expect(verifiedMap.get('L22210MH1995PLC084781')?.status).toBe('verified');

    const failFetch = vi.fn().mockRejectedValue(new Error('ECONNREFUSED'));
    const unavailableMap = await verifyBatchWithMcaProxy(['AAA-0001'], {
      proxyUrl: 'http://localhost:8787',
      fetchImpl: failFetch,
    });
    expect(unavailableMap.get('AAA-0001')?.status).toBe('unavailable');
  });
});
