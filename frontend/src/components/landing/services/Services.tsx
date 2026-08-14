import type { Messages } from '@/i18n/config';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ArrowIcon } from '@/components/ui/ArrowIcon';

export function Services({ messages }: { messages: Messages }) {
  return (
    <section className="section services-section">
      <div className="page-frame">
        <SectionHeading index="04" eyebrow={messages.services.eyebrow} title={messages.services.title} />
        <div className="service-grid reveal">
          {(['team', 'product'] as const).map((id, index) => {
            const item = messages.services[id];
            return (
              <article className="service-card" key={id}>
                <div className="service-number">0{index + 1}</div>
                <p className="technical-label">{item.label}</p>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <a href="#contacts">{item.cta}<ArrowIcon /></a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
