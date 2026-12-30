import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const HOUR_MS = 60 * 60 * 1000;

const klipyResponse = () =>
    Response.json({ data: { data: [{ type: 'gif', file: { hd: { gif: { url: 'https://klipy/x.gif' } } } }] } });

describe('public limit on /random-gif', () => {
    let request: (options: { from: string; client?: string; path?: string }) => Promise<Response>;

    const statuses = async (count: number, options: Parameters<typeof request>[0]) => {
        const seen: number[] = [];
        for (let i = 0; i < count; i += 1) seen.push((await request(options)).status);
        return seen;
    };

    beforeEach(async () => {
        vi.useFakeTimers();
        vi.stubGlobal('fetch', vi.fn(async () => klipyResponse()));
        vi.resetModules();
        const { app } = await import('./api.js');
        request = async ({ from, client, path = '/random-gif?request=cat' }) =>
            app.request(
                path,
                { headers: client ? { 'cf-connecting-ip': client } : {} },
                { incoming: { socket: { remoteAddress: from } } },
            );
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('never limits the bot, even once the public total is spent', async () => {
        for (const client of ['1.1.1.1', '2.2.2.2', '3.3.3.3']) await statuses(20, { from: '10.0.0.1', client });
        expect((await request({ from: '10.0.0.1', client: '4.4.4.4' })).status).toBe(429);

        expect(new Set(await statuses(120, { from: '127.0.0.1' }))).toEqual(new Set([200]));
    });

    it('stops a client after 20 calls without calling Klipy, and leaves the others alone', async () => {
        expect(new Set(await statuses(20, { from: '10.0.0.1', client: '1.1.1.1' }))).toEqual(new Set([200]));

        const blocked = await request({ from: '10.0.0.1', client: '1.1.1.1' });
        expect(blocked.status).toBe(429);
        expect(blocked.headers.get('Retry-After')).toBe('3600');
        expect(fetch).toHaveBeenCalledTimes(20);

        expect((await request({ from: '10.0.0.1', client: '2.2.2.2' })).status).toBe(200);
    });

    it('stops everyone outside after 50 calls in total', async () => {
        for (let i = 0; i < 50; i += 1) {
            expect((await request({ from: '10.0.0.1', client: `1.1.1.${i}` })).status).toBe(200);
        }
        expect((await request({ from: '10.0.0.1', client: '9.9.9.9' })).status).toBe(429);
    });

    it('allows calls again after an hour', async () => {
        await statuses(21, { from: '10.0.0.1', client: '1.1.1.1' });
        vi.advanceTimersByTime(HOUR_MS);
        expect((await request({ from: '10.0.0.1', client: '1.1.1.1' })).status).toBe(200);
    });

    it('does not trust a client header that claims to be the bot', async () => {
        const seen = await statuses(21, { from: '10.0.0.1', client: '127.0.0.1' });
        expect(seen.at(-1)).toBe(429);
    });

    it('counts the trailing slash as the same route and leaves the docs open', async () => {
        await statuses(20, { from: '10.0.0.1', client: '1.1.1.1', path: '/random-gif/' });
        expect((await request({ from: '10.0.0.1', client: '1.1.1.1' })).status).toBe(429);
        expect((await request({ from: '10.0.0.1', client: '1.1.1.1', path: '/openapi.json' })).status).toBe(200);
    });
});
