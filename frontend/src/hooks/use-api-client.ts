'use client';

import { useContext } from 'react';

import { ApiClientContext } from '@/providers/api-client-provider';

export function useApiClient() {
    const client = useContext(ApiClientContext);

    if (!client) {
        throw new Error(
            'useApiClient must be used inside ApiClientProvider',
        );
    }

    return client;
}
