'use client';
import SearchDialog from '@/components/search';
import { uiTexts } from '@/lib/translations';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { type ReactNode } from 'react';

export function Provider({ children }: { children: ReactNode }) {
  return (
    <RootProvider
      search={{ SearchDialog }}
      theme={{ defaultTheme: 'system', enableSystem: true }}
      i18n={{ locale: 'vi', translations: uiTexts }}
    >
      {children}
    </RootProvider>
  );
}
