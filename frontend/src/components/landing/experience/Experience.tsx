'use client';

import { useDeferredValue, useState } from 'react';
import { experienceEntries, experienceFilters, type ExperienceFilter } from '@/data/experience';
import type { Messages } from '@/i18n/config';
import { SectionHeading } from '@/components/ui/SectionHeading';

export function Experience({ messages }: { messages: Messages }) {
  const [filter, setFilter] = useState<ExperienceFilter>('all');
  const deferredFilter = useDeferredValue(filter);
  const visibleEntries = experienceEntries.filter((entry) => deferredFilter === 'all' || entry.tags.includes(deferredFilter));

  return (
    <section className="section experience-section" id="experience">
      <div className="page-frame">
        <SectionHeading index="03" eyebrow={messages.experience.eyebrow} title={messages.experience.title} description={messages.experience.description} />
        <div className="filter-row reveal" aria-label={messages.experience.eyebrow}>
          {experienceFilters.map((id) => (
            <button key={id} type="button" className={filter === id ? 'is-active' : ''} onClick={() => setFilter(id)}>
              {messages.experience.filters[id]}
            </button>
          ))}
        </div>
        <div className="timeline">
          {visibleEntries.map((entry, index) => {
            const content = messages.experience[entry.id];
            return (
              <article className="timeline-entry reveal" key={entry.id}>
                <div className="timeline-marker"><span>{String(index + 1).padStart(2, '0')}</span></div>
                <div className="timeline-period">{content.period}</div>
                <div className="timeline-content">
                  <div className="timeline-tags">{entry.tags.map((tag) => <span key={tag}>{messages.experience.filters[tag]}</span>)}</div>
                  <h3>{content.role}</h3>
                  <p>{content.context}</p>
                  <p className="timeline-result">{content.result}</p>
                  <p className="timeline-stack">{content.stack}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
