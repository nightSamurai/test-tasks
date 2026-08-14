import type {Locale, Messages} from '@/i18n/config';
import {Hero} from '@/components/landing/hero/Hero';
import {FeaturedAssignment} from '@/components/landing/featured/FeaturedAssignment';
import {Expertise} from '@/components/landing/expertise/Expertise';
import {Experience} from '@/components/landing/experience/Experience';
import {About} from '@/components/landing/about/About';
import {Services} from '@/components/landing/services/Services';
import {Contacts} from '@/components/landing/contacts/Contacts';
import {RevealObserver} from '@/components/layout/RevealObserver';

export function PortfolioPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  return (
    <main>
      <RevealObserver />
      <Hero messages={messages} />
      <div className="content-surface">
        <FeaturedAssignment locale={locale} messages={messages} />
        <About messages={messages} />
        <Expertise messages={messages} />
        <Experience messages={messages} />
        <Services messages={messages} />
        <Contacts messages={messages} />
      </div>
    </main>
  );
}
