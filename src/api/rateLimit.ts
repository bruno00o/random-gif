import type { MiddlewareHandler } from 'hono';
import { getConnInfo } from '@hono/node-server/conninfo';

const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

type Limits = { windowMs: number; perClient: number; total: number };

export const rateLimit = ({ windowMs, perClient, total }: Limits): MiddlewareHandler => {
    const usedByClient = new Map<string, number>();
    let used = 0;
    let resetAt = 0;

    return async (c, next) => {
        const address = getConnInfo(c).remote.address ?? 'unknown';
        if (LOOPBACK.has(address)) return next();

        const now = Date.now();
        if (now >= resetAt) {
            usedByClient.clear();
            used = 0;
            resetAt = now + windowMs;
        }

        const client = c.req.header('cf-connecting-ip') ?? address;
        const clientUsed = usedByClient.get(client) ?? 0;
        if (used >= total || clientUsed >= perClient) {
            c.header('Retry-After', String(Math.ceil((resetAt - now) / 1000)));
            return c.json({ error: 'Too many requests' }, 429);
        }

        used += 1;
        usedByClient.set(client, clientUsed + 1);
        return next();
    };
};
