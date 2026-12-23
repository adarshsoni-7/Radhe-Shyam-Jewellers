import { useState, type FormEvent } from 'react';
import type { NavItem, SupportTopic } from '../data/siteConfig';
import { validateNewsletterEmail } from '../utils/catalog';
import type { GmailSendResult } from '../utils/gmailAuth';
import { Button } from './Button';
import { StayConnectedModal } from './StayConnectedModal';

interface FooterProps {
  brandName: string;
  brandLogo?: {
    src: string;
    alt: string;
  };
  brandDescription: string;
  socialLinks: readonly NavItem[];
  exploreLinks: readonly NavItem[];
  accountLinks: readonly NavItem[];
  supportTopics: readonly SupportTopic[];
  newsletter: {
    heading: string;
    description: string;
    placeholder: string;
    buttonLabel: string;
  };
  legal: {
    copyright: string;
    links: readonly { id: string; label: string }[];
  };
  onOpenSupport: (topic: SupportTopic) => void;
  onNavigateHref?: (href: string) => void;
}

export function Footer({
  brandName,
  brandLogo,
  brandDescription,
  socialLinks,
  exploreLinks,
  accountLinks,
  supportTopics,
  newsletter,
  legal,
  onOpenSupport,
  onNavigateHref,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'subscribed'>('idle');
  const [feedback, setFeedback] = useState('');
  const [pendingRecipient, setPendingRecipient] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateNewsletterEmail(email);
    if (!result.valid || !result.normalizedEmail) {
      setStatus('error');
      setFeedback(result.error ?? 'Please enter a valid email address.');
      return;
    }

    setStatus('idle');
    setFeedback('');
    setPendingRecipient(result.normalizedEmail);
  };

  const handleInvitationSent = (delivery: GmailSendResult) => {
    setStatus('subscribed');
    setFeedback(`Welcome invitation sent directly to ${delivery.recipient} via Gmail.`);
    setEmail('');
  };

  const handleLegalClick = (id: string, label: string) => {
    onOpenSupport({
      id,
      label,
      title: label,
      summary:
        id === 'privacy'
          ? 'We respect your privacy. Customer account and order details are strictly isolated and protected.'
          : 'All crystal necklaces displayed reflect handcrafted atelier silhouettes with verified pricing in INR.',
    });
  };

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (
      !onNavigateHref ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    onNavigateHref(href);
  };

  return (
    <footer
      id="footer"
      className="w-full bg-[#F5EEE6] border-t border-[#E6DCD1] pt-16 sm:pt-20 pb-10 text-[#292019]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-[#E6DCD1]">
          {/* Area 1: Brand Information */}
          <div className="lg:col-span-3 space-y-4">
            <a
              href="/"
              onClick={(event) => handleLinkClick(event, '/')}
              className="inline-flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
            >
              {brandLogo && (
                <span className="inline-flex items-center justify-center w-14 h-12 shrink-0 bg-transparent">
                  <img
                    src={brandLogo.src}
                    alt={brandLogo.alt}
                    width={58}
                    height={50}
                    className="w-full h-full object-contain"
                  />
                </span>
              )}
              <span className="font-serif text-2xl tracking-[0.02em] text-[#292019] group-hover:text-[#402309] transition-colors">
                {brandName}
              </span>
            </a>
            <p className="text-sm leading-relaxed text-[#78695D] max-w-xs">
              {brandDescription}
            </p>
            <div className="flex items-center gap-5 pt-1">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  onClick={(event) => {
                    event.preventDefault();
                    onOpenSupport({
                      id: `social-${social.label.toLowerCase()}`,
                      label: social.label,
                      title: `${brandName} on ${social.label}`,
                      summary: `Our official ${social.label} showcase profile will be linked once public social handles are finalized.`,
                    });
                  }}
                  className="text-xs font-semibold tracking-[0.04em] text-[#402309]/85 hover:text-[#A96C20] transition-colors py-1"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          {/* Area 2: Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-serif text-lg font-semibold text-[#292019]">Navigation</h3>
            <ul className="mt-4 space-y-2">
              {exploreLinks.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    onClick={(event) => handleLinkClick(event, item.href)}
                    className="inline-block py-1 text-sm text-[#78695D] hover:text-[#402309] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Area 3: Customer Support */}
          <div className="lg:col-span-2">
            <h3 className="font-serif text-lg font-semibold text-[#292019]">Support</h3>
            <ul className="mt-4 space-y-2">
              <li>
                <a
                  href="/track-order"
                  onClick={(event) => handleLinkClick(event, '/track-order')}
                  className="inline-block py-1 text-sm font-semibold text-[#402309] hover:text-[#A96C20] transition-colors"
                >
                  Order Tracking
                </a>
              </li>
              {supportTopics.map((topic) => (
                <li key={topic.id}>
                  <button
                    type="button"
                    onClick={() => onOpenSupport(topic)}
                    className="inline-block py-1 text-left text-sm text-[#78695D] hover:text-[#402309] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
                  >
                    {topic.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Area 4: Customer Account */}
          <div className="lg:col-span-2">
            <h3 className="font-serif text-lg font-semibold text-[#292019]">Account</h3>
            <ul className="mt-4 space-y-2">
              {accountLinks.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    onClick={(event) => handleLinkClick(event, item.href)}
                    className="inline-block py-1 text-sm text-[#78695D] hover:text-[#402309] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Area 5: Newsletter */}
          <div className="lg:col-span-3">
            <h3 className="font-serif text-lg font-semibold text-[#292019]">{newsletter.heading}</h3>
            <p className="mt-4 text-sm leading-relaxed text-[#78695D]">
              {newsletter.description}
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3">
              <div>
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (status !== 'idle') {
                      setStatus('idle');
                      setFeedback('');
                    }
                  }}
                  placeholder={newsletter.placeholder}
                  aria-invalid={status === 'error'}
                  aria-describedby={feedback ? 'newsletter-feedback' : undefined}
                  className="w-full min-h-[44px] rounded-[8px] bg-[#FBF8F4] border border-[#E6DCD1] px-3.5 text-sm text-[#292019] placeholder:text-[#78695D]/80 focus:border-[#C49A55] focus:outline-none"
                />
              </div>

              <Button type="submit" variant="primary" size="md" className="w-full">
                {newsletter.buttonLabel}
              </Button>

              {feedback && (
                <p
                  id="newsletter-feedback"
                  role={status === 'error' ? 'alert' : 'status'}
                  aria-live="polite"
                  className={`text-xs leading-relaxed ${
                    status === 'error' ? 'text-[#8C3B2B]' : 'text-[#292019]'
                  }`}
                >
                  {feedback}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Copyright & Policy Links */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#78695D]">
          <p>{legal.copyright}</p>
          <div className="flex items-center gap-6">
            {legal.links.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLegalClick(item.id, item.label)}
                className="hover:text-[#402309] transition-colors py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <StayConnectedModal
        recipientEmail={pendingRecipient}
        logoSrc={brandLogo?.src}
        logoAlt={brandLogo?.alt}
        onClose={() => setPendingRecipient(null)}
        onSent={handleInvitationSent}
      />
    </footer>
  );
}
