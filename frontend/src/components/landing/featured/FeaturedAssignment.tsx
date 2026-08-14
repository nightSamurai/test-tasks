import Link from 'next/link';
import {siteConfig} from '@/config/site';
import type {Locale, Messages} from '@/i18n/config';
import {ArrowIcon} from '@/components/ui/ArrowIcon';

export function FeaturedAssignment({locale, messages}: { locale: Locale; messages: Messages }) {
    const stack = ['Next.js', 'NestJS', 'PostgreSQL', 'Redis', 'BullMQ'];

    return (
        <section className="featured-section page-frame" id="featured">
            <Link href={`/${locale}/test-assignment`} className="featured-card reveal">
                <div className="featured-topline">
                    <span>{messages.featured.routeLabel}</span>
                    <span>{messages.featured.eyebrow}</span>
                </div>
                <div className="featured-layout">
                    <div>
                        <p className="technical-label">{messages.featured.companyLabel}</p>
                        <p className="featured-company">{siteConfig.testCompany}</p>
                    </div>
                    <div className="featured-copy">
                        <h2>{messages.featured.title}</h2>
                        <p>{messages.featured.description}</p>
                        <div className="tag-list">{stack.map((item) => <span key={item}>{item}</span>)}</div>
                    </div>
                    <div className="featured-action">
                        <span>{messages.featured.open}</span>
                        <span className="round-arrow animate-pulse"><ArrowIcon/></span>
                    </div>
                </div>
            </Link>
        </section>
    );
}
