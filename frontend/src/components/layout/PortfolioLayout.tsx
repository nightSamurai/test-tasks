import type { ReactNode } from 'react';
import type { Locale, Messages } from '@/i18n/config';
import { Navigation } from './Navigation';
import { DocumentLocale } from './DocumentLocale';

type PortfolioLayoutProps = {
  locale: Locale;
  messages: Messages;
  children: ReactNode;
};

export function PortfolioLayout({ locale, messages, children }: PortfolioLayoutProps) {
  return (
    <div className="site-shell">
      <DocumentLocale locale={locale} />
      <Navigation locale={locale} messages={messages} />
      {children}
    </div>
  );
}
