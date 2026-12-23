import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGmailRawMessage,
  buildWelcomeInvitation,
  encodeBase64Url,
  sanitizeHeaderValue,
} from './invitationEmail';

function decodeBase64Url(encoded: string): string {
  const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  return Buffer.from(padded, 'base64').toString('utf8');
}

test('buildWelcomeInvitation creates complete RadheShyam Crystal Jewel welcome invitation for soniadarsh487@gmail.com', () => {
  const invitation = buildWelcomeInvitation('  SoniAdarsh487@gmail.com  ');

  assert.equal(invitation.to, 'soniadarsh487@gmail.com');
  assert.match(invitation.subject, /RadheShyam Crystal Jewel/i);
  assert.match(invitation.leadParagraph, /RadheShyam Crystal Jewel/i);
  assert.match(invitation.leadParagraph, /glimpse/i);
  assert.match(invitation.leadParagraph, /value/i);
  assert.equal(invitation.highlights.length, 3);
  assert.match(invitation.plainText, /RadheShyam Crystal Jewel/);
  assert.match(invitation.html, /#FAF8F3/);
  assert.match(invitation.html, /#B99A68/);
});

test('buildWelcomeInvitation rejects invalid email addresses', () => {
  assert.throws(() => buildWelcomeInvitation('not-an-email'), /valid email/i);
  assert.throws(() => buildWelcomeInvitation(''), /enter your email/i);
});

test('sanitizeHeaderValue strips CRLF injection attempts', () => {
  const malicious = 'soniadarsh487@gmail.com\r\nBcc: attacker@evil.example';
  const cleaned = sanitizeHeaderValue(malicious);
  assert.equal(cleaned.includes('\r'), false);
  assert.equal(cleaned.includes('\n'), false);
});

test('buildGmailRawMessage produces valid URL-safe base64 MIME with multipart text and html', () => {
  const invitation = buildWelcomeInvitation('soniadarsh487@gmail.com');
  const raw = buildGmailRawMessage(invitation);

  assert.equal(/[+/=]/.test(raw), false, 'raw payload must be base64url without +, /, or =');

  const decoded = decodeBase64Url(raw);
  assert.match(decoded, /^To: soniadarsh487@gmail\.com\r\n/);
  assert.match(decoded, /MIME-Version: 1\.0\r\n/);
  assert.match(decoded, /Content-Type: multipart\/alternative/);
  assert.match(decoded, /Content-Type: text\/plain; charset="UTF-8"/);
  assert.match(decoded, /Content-Type: text\/html; charset="UTF-8"/);
  assert.match(decoded, /RadheShyam Crystal Jewel/);
});

test('encodeBase64Url safely encodes Unicode characters such as em dashes and bullets', () => {
  const sample = 'RadheShyam — Elegance • Crystal';
  const encoded = encodeBase64Url(sample);
  assert.equal(decodeBase64Url(encoded), sample);
});
