'use client';

import {
    createContext,
    ReactNode,
    useMemo,
} from 'react';

import {ApiClient} from '@/api/test-001/api-client';

export const ApiClientContext =
    createContext<ApiClient | null>(null);

interface ApiClientProviderProps {
    children: ReactNode;
}

export function ApiClientProvider({children}: ApiClientProviderProps) {
    const client = useMemo(
        () =>
            new ApiClient(
                process.env.NEXT_PUBLIC_API_URL!,
            ),
        [],
    );

    return (
        <ApiClientContext.Provider value={client}>
            {children}
        </ApiClientContext.Provider>
    );
}
