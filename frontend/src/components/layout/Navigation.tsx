'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import type { Locale, Messages } from '@/i18n/config';

type NavigationProps = {
  locale: Locale;
  messages: Messages;
};

const navigationItems = [
  ['about', 'about'],
  ['test work', 'featured'],
  ['expertise', 'expertise'],
  ['experience', 'experience'],
  ['contacts', 'contacts'],
] as const;

export function Navigation({ locale, messages }: NavigationProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const alternateLocale: Locale = locale === 'en' ? 'ru' : 'en';
  const alternatePath = pathname.replace(/^\/(en|ru)/, `/${alternateLocale}`);
  const isHome = pathname === `/${locale}`;

  return (
    <header className="site-header">
      <Link className="wordmark" href={`/${locale}`} aria-label={messages.hero.title}>
        <span className="wordmark-mark">Lee</span>
        <span>{messages.navigation.brand}</span>
      </Link>

      <button
        className="menu-toggle"
        type="button"
        aria-expanded={isOpen}
        aria-controls="site-navigation"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? messages.navigation.close : messages.navigation.menu}
      </button>

      <nav
        id="site-navigation"
        aria-label={messages.navigation.label}
        className={isOpen ? 'site-nav is-open' : 'site-nav'}
      >
        {navigationItems.map(([key, id]) => (
          <Link key={key} href={isHome ? `#${id}` : `/${locale}#${id}`} onClick={() => setIsOpen(false)}>
            {messages.navigation[key]}
          </Link>
        ))}
      </nav>

      <div className="locale-switch" aria-label={messages.navigation.language}>
        <span>{locale.toUpperCase()}</span>
        <span className="locale-divider">/</span>
        <Link href={alternatePath}>{alternateLocale.toUpperCase()}</Link>
      </div>
    </header>
  );
}
