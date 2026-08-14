import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PortfolioPage } from '@/components/PortfolioPage';
import { getMessages, isLocale } from '@/i18n/config';

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const messages = getMessages(locale);
  return {
    title: messages.meta.title,
    description: messages.meta.description,
    alternates: { languages: { en: '/en', ru: '/ru' } },
    openGraph: { title: messages.meta.title, description: messages.meta.description, type: 'website' },
  };
}

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <PortfolioPage locale={locale} messages={getMessages(locale)} />;
}
