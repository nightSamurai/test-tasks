import dynamic from 'next/dynamic';
import { siteConfig } from '@/config/site';
import type { Messages } from '@/i18n/config';
import { ArrowIcon } from '@/components/ui/ArrowIcon';

const HeroScene = dynamic(() => import('@/components/HeroScene'), {
  loading: () => <div className="hero-orbit-fallback" aria-hidden="true" />,
});

export function Hero({ messages }: { messages: Messages }) {
  return (
    <section className="hero" id="top">
      <div className="hero-grid" aria-hidden="true" />
      <HeroScene />
      <div className="hero-content page-frame">
        <div className="hero-copy">
          <p className="technical-label hero-label">{messages.hero.eyebrow}</p>
          <p className="owner-name">{messages.hero.title}</p>
          <h1>{siteConfig.ownerName}</h1>
          <p className="hero-range">{messages.hero.range}</p>
          <p className="hero-thesis">{messages.hero.thesis}</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#experience">
              {messages.hero.viewExperience}<ArrowIcon />
            </a>
            <a className="button button-ghost" href="#contacts">
              {messages.hero.hireMe}
            </a>
          </div>
        </div>
      </div>
      <a className="scroll-cue" href="#featured">
        <span>{messages.hero.scroll}</span>
        <span className="scroll-line" />
      </a>
      <div className="hero-coordinate" aria-hidden="true">51.5072° N / 0.1276° W</div>
    </section>
  );
}
