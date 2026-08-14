import en from './messages/en.json';
import ru from './messages/ru.json';

export const locales = ['en', 'ru'] as const;
export type Locale = (typeof locales)[number];
export type Messages = typeof en;

const messages: Record<Locale, Messages> = { en, ru };

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export function getMessages(locale: Locale): Messages {
  return messages[locale];
}
