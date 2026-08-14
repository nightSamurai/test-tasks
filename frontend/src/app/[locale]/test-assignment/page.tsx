import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getMessages, isLocale} from '@/i18n/config';
import MainContent from "@/components/test-task/001/main-content";

export async function generateMetadata({params}: PageProps<'/[locale]/test-assignment'>): Promise<Metadata> {
    const {locale} = await params;
    if (!isLocale(locale)) return {};
    return {title: getMessages(locale).meta.testTitle};
}

export default async function TestAssignmentPage({params}: PageProps<'/[locale]/test-assignment'>) {
    const {locale} = await params;
    if (!isLocale(locale)) notFound();

    const messages = getMessages(locale);

    return (
        <MainContent locale={locale} messages={messages} />
    );
}
