import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { serveStatic } from '@hono/node-server/serve-static';
import { swaggerUI } from '@hono/swagger-ui';
import randomGif from './routes/randomGif.js';
import { openApiSpec } from './openapi.js';
import { rateLimit } from './rateLimit.js';

const HOUR_MS = 60 * 60 * 1000;

export const app = new Hono();

app.use('*', cors({ origin: '*' }));

app.use('/random-gif/*', rateLimit({ windowMs: HOUR_MS, perClient: 20, total: 50 }));
app.route('/random-gif', randomGif);

app.get('/openapi.json', (c) => c.json(openApiSpec));
app.get('/swagger-random-gif', swaggerUI({ url: '/openapi.json' }));

app.use('/*', serveStatic({ root: './static' }));
