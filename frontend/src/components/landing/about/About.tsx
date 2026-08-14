import type { Messages } from '@/i18n/config';
import { SectionHeading } from '@/components/ui/SectionHeading';

export function About({ messages }: { messages: Messages }) {
  return (
    <section className="section page-frame about-section" id="about">
      <SectionHeading index="06" eyebrow={messages.about.eyebrow} title={messages.about.title} />
      <div className="about-layout reveal">
        <p className="about-intro">{messages.about.intro}</p>
        <ol className="principles-list">
          {messages.about.principles.map((principle, index) => (
            <li key={principle}><span>0{index + 1}</span><p>{principle}</p></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
