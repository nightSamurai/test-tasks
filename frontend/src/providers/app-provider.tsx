'use client';

import type { ReactNode } from 'react';
import {
  MantineProvider,
  createTheme,
  type MantineColorScheme,
} from '@mantine/core';
import { ModalsProvider } from '@mantine/modals';
import { ApiClientProvider } from './api-client-provider';

const theme = createTheme({
  fontFamily: 'var(--font-manrope), sans-serif',
  fontFamilyMonospace: 'var(--font-space-mono), monospace',
  primaryColor: 'lime',
  primaryShade: 5,
  defaultRadius: 0,
  cursorType: 'pointer',
});

type AppProviderProps = {
  children: ReactNode;
  defaultColorScheme?: MantineColorScheme;
};

export function AppProvider({
  children,
  defaultColorScheme = 'auto',
}: AppProviderProps) {
  return (
    <MantineProvider theme={theme} defaultColorScheme={defaultColorScheme}>
      <ModalsProvider>
        <ApiClientProvider>{children}</ApiClientProvider>
      </ModalsProvider>
    </MantineProvider>
  );
}
