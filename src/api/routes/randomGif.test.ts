import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Hono } from 'hono';
import randomGif from './randomGif.js';

vi.mock('random-words', () => ({
    generate: vi.fn(() => ['dolphin']),
}));

const makeKlipyResponse = (url: string) =>
    new Response(
        JSON.stringify({
            result: true,
            data: { data: [{ type: 'gif', file: { hd: { gif: { url } } } }] },
        }),
    );

describe('GET /random-gif', () => {
    const app = new Hono().route('/', randomGif);

    beforeEach(() => {
        process.env.KLIPY_KEY = 'test-key';
        vi.stubGlobal('fetch', vi.fn());
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it('uses a provided search word and returns the gif', async () => {
        const mockFetch = vi.mocked(fetch);
        mockFetch.mockResolvedValueOnce(makeKlipyResponse('https://klipy/test.gif'));

        const res = await app.request('/?request=cat&locale=FR&numberOfResults=12');

        expect(res.status).toBe(200);
        const body = await res.json();
        expect(body).toEqual({
            word: 'cat',
            gif: 'https://klipy/test.gif',
            locale: 'FR',
            numberOfResults: 12,
        });
        const calledUrl = mockFetch.mock.calls[0][0] as string;
        expect(calledUrl).toContain('q=cat');
        expect(calledUrl).toContain('locale=fr_FR');
        expect(calledUrl).toContain('per_page=12');
    });

    it('falls back to a locally-generated random word when no request is given', async () => {
        const mockFetch = vi.mocked(fetch);
        mockFetch.mockResolvedValueOnce(makeKlipyResponse('https://klipy/x.gif'));

        const res = await app.request('/');

        expect(res.status).toBe(200);
        const body = await res.json();
        expect(body.word).toBe('dolphin');
        expect(body.locale).toBe('US');
        expect(body.numberOfResults).toBe(10);
        expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('rejects malicious locale and falls back to US', async () => {
        const mockFetch = vi.mocked(fetch);
        mockFetch.mockResolvedValueOnce(makeKlipyResponse('https://klipy/x.gif'));

        const res = await app.request('/?locale=FR;DROP');

        const body = await res.json();
        expect(body.locale).toBe('US');
    });

    it('ignores non-numeric numberOfResults', async () => {
        const mockFetch = vi.mocked(fetch);
        mockFetch.mockResolvedValueOnce(makeKlipyResponse('https://klipy/x.gif'));

        const res = await app.request('/?numberOfResults=abc');

        const body = await res.json();
        expect(body.numberOfResults).toBe(10);
    });

    it('clamps numberOfResults to [1, 50]', async () => {
        const mockFetch = vi.mocked(fetch);
        mockFetch.mockResolvedValueOnce(makeKlipyResponse('https://klipy/a.gif'));
        mockFetch.mockResolvedValueOnce(makeKlipyResponse('https://klipy/b.gif'));

        const tooHigh = await (await app.request('/?numberOfResults=9999')).json();
        expect(tooHigh.numberOfResults).toBe(50);

        const tooLow = await (await app.request('/?numberOfResults=0')).json();
        expect(tooLow.numberOfResults).toBe(1);
    });

    it('returns 404 when Klipy has no results', async () => {
        const mockFetch = vi.mocked(fetch);
        mockFetch.mockResolvedValueOnce(new Response(JSON.stringify({ result: true, data: { data: [] } })));

        const res = await app.request('/?request=zzzxxxnomatch');

        expect(res.status).toBe(404);
        const body = await res.json();
        expect(body.error).toBe('No GIF found');
    });

    it.each(['100%', '50% off', '%41', 'a+b', 'é&è'])('searches for %j exactly as typed', async (word) => {
        const mockFetch = vi.mocked(fetch);
        mockFetch.mockResolvedValueOnce(makeKlipyResponse('https://klipy/x.gif'));

        const res = await app.request(`/?request=${encodeURIComponent(word)}`);

        expect(res.status).toBe(200);
        expect((await res.json()).word).toBe(word);
        expect(new URL(mockFetch.mock.calls[0][0] as string).searchParams.get('q')).toBe(word);
    });

    it.each([
        ['an error status', () => Promise.resolve(new Response('{"result":false}', { status: 429 }))],
        ['a page that is not JSON', () => Promise.resolve(new Response('<html></html>'))],
        ['no result list', () => Promise.resolve(new Response('{"result":false}'))],
        ['a network failure', () => Promise.reject(new Error('connection refused'))],
    ])('returns 502 and logs the failure when Klipy answers with %s', async (_, answer) => {
        const log = vi.spyOn(console, 'error').mockImplementation(() => {});
        vi.mocked(fetch).mockImplementationOnce(answer);

        const res = await app.request('/?request=secretword');

        expect(res.status).toBe(502);
        expect((await res.json()).error).toBe('GIF provider unavailable');
        expect(log).toHaveBeenCalledOnce();
        const logged = log.mock.calls[0].map(String).join(' ');
        expect(logged).not.toContain('test-key');
        expect(logged).not.toContain('secretword');
    });

    it('gives up on Klipy after a timeout', async () => {
        const timeout = vi.spyOn(AbortSignal, 'timeout');
        const mockFetch = vi.mocked(fetch);
        mockFetch.mockResolvedValueOnce(makeKlipyResponse('https://klipy/x.gif'));

        await app.request('/?request=cat');

        expect(timeout).toHaveBeenCalledWith(5000);
        expect(mockFetch.mock.calls[0][1]?.signal).toBe(timeout.mock.results[0].value);
    });

    it('skips ad items and returns an actual gif', async () => {
        const mockFetch = vi.mocked(fetch);
        mockFetch.mockResolvedValueOnce(
            new Response(
                JSON.stringify({
                    result: true,
                    data: {
                        data: [
                            { type: 'ad', file: {} },
                            { type: 'gif', file: { hd: { gif: { url: 'https://klipy/real.gif' } } } },
                        ],
                    },
                }),
            ),
        );

        const res = await app.request('/?request=cat');

        expect(res.status).toBe(200);
        const body = await res.json();
        expect(body.gif).toBe('https://klipy/real.gif');
    });
});
