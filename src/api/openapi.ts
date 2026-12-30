export const openApiSpec = {
    openapi: '3.0.3',
    info: {
        title: 'Random GIF API',
        version: '1.0.0',
    },
    paths: {
        '/random-gif/': {
            get: {
                tags: ['random-gif'],
                description: 'Get a random GIF from Klipy API',
                parameters: [
                    {
                        in: 'query',
                        name: 'request',
                        schema: { type: 'string', example: 'random' },
                        description: 'Request to search on Klipy',
                    },
                    {
                        in: 'query',
                        name: 'locale',
                        schema: { type: 'string', example: 'US' },
                        description: 'Language of the request to search on Klipy',
                    },
                    {
                        in: 'query',
                        name: 'numberOfResults',
                        schema: { type: 'string', example: '10' },
                        description: 'Number of results to search on Klipy (for randomization)',
                    },
                ],
                responses: {
                    '200': { description: 'Returns a random GIF from Klipy API' },
                    '404': { description: 'No GIF found for this word' },
                    '429': { description: 'Too many requests, see the Retry-After header' },
                    '502': { description: 'Klipy is unavailable' },
                },
            },
        },
    },
} as const;
