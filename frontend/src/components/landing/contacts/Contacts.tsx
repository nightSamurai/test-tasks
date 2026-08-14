import { getConfiguredContacts, type ContactType } from '@/data/contacts';
import type { Messages } from '@/i18n/config';
import { ArrowIcon } from '@/components/ui/ArrowIcon';
import {siteConfig} from "@/config/site";

export function Contacts({ messages }: { messages: Messages }) {
  const contacts = getConfiguredContacts();

  return (
    <footer className="contacts-section" id="contacts">
      <div className="page-frame">
        <div className="contacts-index"><span>05</span><span>{messages.contacts.eyebrow}</span></div>
        <div className="contacts-main reveal">
          <h2>{messages.contacts.title}</h2>
          <div className="contact-actions pt-8">
            <a target="_blank" className="button button-light" href={siteConfig.contacts.telegram}>{messages.contacts.interview}<ArrowIcon /></a>
            <a target="_blank" className="button button-outline-light" href={siteConfig.contacts.telegram}>{messages.contacts.project}</a>
          </div>
        </div>
        <div className="contact-links" id="contact-links">
          {contacts.length ? contacts.map((contact) => (
            <a key={contact.type} href={contact.href} target="_blank" rel="noreferrer">
              {messages.contacts[contact.type as ContactType]}<ArrowIcon />
            </a>
          )) : <p>{messages.contacts.unavailable}</p>}
        </div>
        <div className="footer-line"><span>© {new Date().getFullYear()}</span><span>{messages.contacts.footer}</span><a href="#top">↑ {messages.common.backToTop}</a></div>
      </div>
    </footer>
  );
}
