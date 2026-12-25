import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { loadMcaConfig } from './config';
import { McaVerificationService } from './mcaService';
import { SlidingWindowRateLimiter } from './rateLimiter';

const MAX_BODY_BYTES = 32 * 1024;

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks: Buffer[] = [];

    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text.length === 0 ? {} : JSON.parse(text));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', () => reject(new Error('READ_ERROR')));
  });
}

function sendJson(
  res: ServerResponse,
  statusCode: number,
  body: unknown,
  allowedOrigin: string,
  extraHeaders: Record<string, string> = {},
) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    ...extraHeaders,
  });
  res.end(JSON.stringify(body));
}

export function createMcaHttpServer(env: Record<string, string | undefined> = process.env) {
  const config = loadMcaConfig(env);
  const service = new McaVerificationService(config);
  const limiter = new SlidingWindowRateLimiter(
    config.rateLimitWindowMs,
    config.rateLimitMax,
  );

  const server = createServer(async (req, res) => {
    const method = req.method ?? 'GET';
    const url = req.url ?? '/';
    const path = url.split('?')[0] ?? '/';

    if (method === 'OPTIONS') {
      sendJson(res, 204, null, config.allowedOrigin);
      return;
    }

    if (method === 'GET' && path === '/api/mca/status') {
      sendJson(res, 200, service.getServiceStatus(), config.allowedOrigin);
      return;
    }

    const clientIp =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0]?.trim()
        : undefined) ??
      req.socket.remoteAddress ??
      'unknown';

    const rate = limiter.check(clientIp);
    if (!rate.allowed) {
      sendJson(
        res,
        429,
        { error: 'Rate limit exceeded. Please retry later.' },
        config.allowedOrigin,
        { 'Retry-After': String(rate.retryAfterSeconds) },
      );
      return;
    }

    if (method === 'POST' && (path === '/api/mca/verify' || path === '/api/mca/verify-batch')) {
      try {
        const body = (await readJsonBody(req)) as Record<string, unknown>;

        if (path === '/api/mca/verify') {
          if (typeof body.identifier !== 'string' || body.identifier.trim().length === 0) {
            sendJson(res, 400, { error: 'Field "identifier" (non-empty string) is required.' }, config.allowedOrigin);
            return;
          }
          const result = await service.verifyOne(body.identifier);
          sendJson(res, 200, result, config.allowedOrigin);
          return;
        }

        if (!Array.isArray(body.identifiers) || body.identifiers.some((v) => typeof v !== 'string')) {
          sendJson(res, 400, { error: 'Field "identifiers" (string[]) is required.' }, config.allowedOrigin);
          return;
        }

        const batch = await service.verifyBatch(body.identifiers as string[]);
        sendJson(res, 200, batch, config.allowedOrigin);
        return;
      } catch (err) {
        const code = err instanceof Error ? err.message : 'SERVER_ERROR';
        if (code === 'PAYLOAD_TOO_LARGE') {
          sendJson(res, 413, { error: 'Request payload exceeds maximum allowed size.' }, config.allowedOrigin);
          return;
        }
        if (code === 'INVALID_JSON') {
          sendJson(res, 400, { error: 'Malformed JSON request body.' }, config.allowedOrigin);
          return;
        }
        sendJson(res, 500, { error: 'Internal verification proxy error.' }, config.allowedOrigin);
        return;
      }
    }

    sendJson(res, 404, { error: 'Endpoint not found.' }, config.allowedOrigin);
  });

  return { server, config, service };
}

// Start directly only when executed as entrypoint
if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}`) {
  const { server, config } = createMcaHttpServer();
  server.listen(config.port, '127.0.0.1', () => {
    // Log strictly non-secret readiness info
    console.log(
      `[mca-proxy] listening on http://127.0.0.1:${config.port} (configured=${config.enabled}, provider=${config.enabled ? config.provider : 'none'})`,
    );
  });
}
