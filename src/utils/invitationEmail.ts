import { validateNewsletterEmail } from './catalog';

export interface InvitationHighlight {
  title: string;
  detail: string;
}

export interface WelcomeInvitation {
  to: string;
  brandTitle: string;
  brandSubtitle: string;
  eyebrow: string;
  subject: string;
  headline: string;
  greeting: string;
  leadParagraph: string;
  bodyParagraphs: readonly string[];
  highlights: readonly InvitationHighlight[];
  closingNote: string;
  signatureLine: string;
  signatureBrand: string;
  plainText: string;
  html: string;
}

const CONTROL_AND_NEWLINE_REGEX = /[\r\n\u0000-\u001F\u007F]+/g;

/**
 * Strips CR, LF, and control characters from header fields to prevent
 * RFC 2822 / MIME header injection.
 */
export function sanitizeHeaderValue(value: string): string {
  return value.replace(CONTROL_AND_NEWLINE_REGEX, ' ').trim();
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Encodes a UTF-8 string to URL-safe Base64 (RFC 4648 §5) required by Gmail API `raw`.
 */
export function encodeBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

/**
 * Encodes a header value using RFC 2047 UTF-8 Base64 when non-ASCII characters appear.
 */
function encodeMimeHeader(value: string): string {
  const safe = sanitizeHeaderValue(value);
  if (/^[\x20-\x7E]*$/.test(safe)) {
    return safe;
  }
  const bytes = new TextEncoder().encode(safe);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `=?UTF-8?B?${btoa(binary)}?=`;
}

export function buildWelcomeInvitation(recipientEmail: string): WelcomeInvitation {
  const validation = validateNewsletterEmail(recipientEmail);
  if (!validation.valid || !validation.normalizedEmail) {
    throw new Error(validation.error ?? 'Please provide a valid email address.');
  }

  const to = sanitizeHeaderValue(validation.normalizedEmail).toLowerCase();
  const brandTitle = 'RadheShyam Crystal Jewel';
  const brandSubtitle = 'Shree Radheshyam · SR Necklaces & More';
  const eyebrow = 'PRIVATE WELCOME INVITATION';
  const subject = 'Welcome to RadheShyam Crystal Jewel — Your Private Invitation';
  const headline = 'You Are Now a Part of Our World.';
  const greeting = 'Warmest Greetings,';
  const leadParagraph =
    'You are now officially a part of RadheShyam Crystal Jewel — and we are delighted to offer you a glimpse of the quiet beauty, craftsmanship, and lasting value we strive to add to your life.';

  const bodyParagraphs = [
    'Every piece we create begins with thoughtfully selected faceted crystals and balanced gold-toned accents, shaped with patience so it drapes effortlessly from intimate everyday rituals to cherished celebrations.',
    'More than jewelry, our vision is to bring calm radiance, personal meaning, and timeless confidence into the moments that matter most to you.',
  ] as const;

  const highlights: readonly InvitationHighlight[] = [
    {
      title: 'First Glimpse of New Creations',
      detail: 'Private previews of newly hand-strung crystal necklaces and limited artisan releases.',
    },
    {
      title: 'Stories of Craft & Crystal Care',
      detail: 'Closer perspectives on natural crystal textures, styling inspiration, and heirloom care.',
    },
    {
      title: 'Personal Atelier Attention',
      detail: 'Thoughtful guidance whenever you are selecting a signature piece for yourself or someone dear.',
    },
  ];

  const closingNote =
    'Thank you for welcoming RadheShyam Crystal Jewel into your journey. We look forward to adorning your everyday moments with elegance inspired by nature.';
  const signatureLine = 'With warmth and gratitude,';
  const signatureBrand = 'RadheShyam Crystal Jewel — Shree Radheshyam';

  const plainText = [
    eyebrow,
    brandTitle.toUpperCase(),
    '',
    greeting,
    '',
    leadParagraph,
    '',
    ...bodyParagraphs.flatMap((paragraph) => [paragraph, '']),
    'What You Can Look Forward To:',
    ...highlights.map((item) => `• ${item.title}: ${item.detail}`),
    '',
    closingNote,
    '',
    signatureLine,
    signatureBrand,
  ].join('\n');

  const htmlHighlights = highlights
    .map(
      (item) => `
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #E9E2D8;">
            <p style="margin: 0 0 4px 0; font-family: Georgia, 'Times New Roman', serif; font-size: 15px; color: #26231F;">
              ${escapeHtml(item.title)}
            </p>
            <p style="margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 13px; line-height: 1.6; color: #81786E;">
              ${escapeHtml(item.detail)}
            </p>
          </td>
        </tr>`,
    )
    .join('');

  const htmlParagraphs = bodyParagraphs
    .map(
      (paragraph) => `
        <p style="margin: 0 0 16px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 15px; line-height: 1.75; color: #4A443D;">
          ${escapeHtml(paragraph)}
        </p>`,
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin: 0; padding: 32px 16px; background-color: #F1EAE0; color: #26231F;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #FAF8F3; border: 1px solid #E9E2D8;">
      <tr>
        <td style="padding: 40px 36px 24px 36px; text-align: center; border-bottom: 1px solid #E9E2D8;">
          <p style="margin: 0 0 10px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 11px; letter-spacing: 0.22em; color: #B99A68; text-transform: uppercase;">
            ${escapeHtml(eyebrow)}
          </p>
          <h1 style="margin: 0; font-family: Georgia, 'Times New Roman', serif; font-size: 28px; font-weight: 400; line-height: 1.25; color: #26231F;">
            ${escapeHtml(brandTitle)}
          </h1>
          <p style="margin: 8px 0 0 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 12px; letter-spacing: 0.14em; color: #81786E; text-transform: uppercase;">
            ${escapeHtml(brandSubtitle)}
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding: 36px;">
          <h2 style="margin: 0 0 20px 0; font-family: Georgia, 'Times New Roman', serif; font-size: 22px; font-weight: 400; color: #26231F;">
            ${escapeHtml(headline)}
          </h2>
          <p style="margin: 0 0 16px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 15px; line-height: 1.75; color: #26231F;">
            ${escapeHtml(greeting)}
          </p>
          <p style="margin: 0 0 16px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 15px; line-height: 1.75; color: #26231F;">
            ${escapeHtml(leadParagraph)}
          </p>
          ${htmlParagraphs}
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin: 24px 0; background-color: #F6F1E7; border: 1px solid #E9E2D8; padding: 8px 20px;">
            <tr>
              <td style="padding: 12px 0 8px 0;">
                <p style="margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 11px; letter-spacing: 0.18em; color: #B99A68; text-transform: uppercase;">
                  THE VALUE WE BRING TO YOUR JOURNEY
                </p>
              </td>
            </tr>
            ${htmlHighlights}
          </table>
          <p style="margin: 20px 0 24px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 15px; line-height: 1.75; color: #4A443D;">
            ${escapeHtml(closingNote)}
          </p>
          <p style="margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 14px; color: #81786E;">
            ${escapeHtml(signatureLine)}
          </p>
          <p style="margin: 6px 0 0 0; font-family: Georgia, 'Times New Roman', serif; font-size: 16px; color: #26231F;">
            ${escapeHtml(signatureBrand)}
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return {
    to,
    brandTitle,
    brandSubtitle,
    eyebrow,
    subject,
    headline,
    greeting,
    leadParagraph,
    bodyParagraphs,
    highlights,
    closingNote,
    signatureLine,
    signatureBrand,
    plainText,
    html,
  };
}

/**
 * Builds an RFC 2822 multipart/alternative MIME message and encodes it
 * as base64url for Gmail API `users/me/messages/send`.
 */
export function buildGmailRawMessage(invitation: WelcomeInvitation): string {
  const boundary = 'radheshyam_invitation_boundary_v1';
  const safeTo = sanitizeHeaderValue(invitation.to);
  const encodedSubject = encodeMimeHeader(invitation.subject);

  const mimeLines = [
    `To: ${safeTo}`,
    `Subject: ${encodedSubject}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 8bit',
    '',
    invitation.plainText,
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: 8bit',
    '',
    invitation.html,
    '',
    `--${boundary}--`,
  ];

  return encodeBase64Url(mimeLines.join('\r\n'));
}
