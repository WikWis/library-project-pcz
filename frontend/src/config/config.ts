const BACKEND_URL = import.meta.env.PUBLIC_BACKEND_URL;

if (!BACKEND_URL) {
    throw new Error('Brak wymaganej zmiennej PUBLIC_BACKEND_URL');
}

/** Settings used by the frontend. */
export interface Config {
    /** Settings available in the browser. */
    public: {
        /** Base URL of the library API. */
        backendUrl: string
    }
}

/** Uses `PUBLIC_BACKEND_URL` as the API base URL after removing trailing slashes. */
export const config: Config = {
    public: {
        backendUrl: BACKEND_URL.replace(/\/+$/, ''),
    },
} as const;