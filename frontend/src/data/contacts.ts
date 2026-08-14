import { siteConfig } from '@/config/site';

export const contactTypes = ['email', 'telegram', 'github', 'linkedin'] as const;
export type ContactType = (typeof contactTypes)[number];

export function getConfiguredContacts() {
  return contactTypes.flatMap((type) => {
    const href = siteConfig.contacts[type];
    return href ? [{ type, href }] : [];
  });
}
