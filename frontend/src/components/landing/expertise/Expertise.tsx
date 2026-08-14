'use client';

import { useState } from 'react';
import { expertiseIds, type ExpertiseId } from '@/data/expertise';
import type { Messages } from '@/i18n/config';
import { SectionHeading } from '@/components/ui/SectionHeading';

export function Expertise({ messages }: { messages: Messages }) {
  const [active, setActive] = useState<ExpertiseId>('frontend');
  const content = messages.expertise[active];

  return (
    <section className="section page-frame expertise-section" id="expertise">
      <SectionHeading index="02" eyebrow={messages.expertise.eyebrow} title={messages.expertise.title} description={messages.expertise.description} />
      <div className={`expertise-console reveal mode-${active}`}>
        <div className="expertise-tabs" role="tablist" aria-label={messages.expertise.eyebrow}>
          {expertiseIds.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active === id}
              onClick={() => setActive(id)}
            >
              <span>{messages.expertise[id].number}</span>
              {messages.expertise[id].label}
            </button>
          ))}
        </div>
        <div className="expertise-display" role="tabpanel" key={active}>
          <div className="expertise-index">{content.number}</div>
          <div className="expertise-main">
            <p className="technical-label">{messages.common.systemMode} / {content.label}</p>
            <h3>{content.title}</h3>
            <p>{content.description}</p>
          </div>
          <ol className="expertise-list">
            {content.items.map((item, index) => (
              <li key={item}><span>0{index + 1}</span>{item}</li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
