export type GifResponse = {
    word: string;
    gif: string;
    locale: string;
    numberOfResults: number;
};

export type GifResult =
    | { status: 'found'; gif: GifResponse }
    | { status: 'notFound' }
    | { status: 'unavailable' };

export const fetchGif = async (
    search: string | null,
    locale: string | null,
    limit: string | null,
): Promise<GifResult> => {
    const url = new URL(`${process.env.URL_API}/random-gif`);
    if (search) url.searchParams.append('request', search);
    if (locale) url.searchParams.append('locale', locale);
    if (limit) url.searchParams.append('numberOfResults', limit);

    try {
        const response = await fetch(url.href);
        if (response.status === 404) return { status: 'notFound' };
        if (!response.ok) return { status: 'unavailable' };
        return { status: 'found', gif: (await response.json()) as GifResponse };
    } catch (err) {
        console.error('Failed to fetch gif:', err);
        return { status: 'unavailable' };
    }
};
