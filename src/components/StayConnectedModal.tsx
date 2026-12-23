import { useEffect, useState } from 'react';
import { Check, Mail, Send, X } from 'lucide-react';
import {
  GmailAuthError,
  getGmailSession,
  sendWelcomeInvitationViaGmail,
  signInWithGmail,
  signOutGmail,
  subscribeGmailAuth,
  type GmailSendResult,
  type GmailSession,
} from '../utils/gmailAuth';
import { buildWelcomeInvitation } from '../utils/invitationEmail';
import { Button } from './Button';

interface StayConnectedModalProps {
  recipientEmail: string | null;
  logoSrc?: string;
  logoAlt?: string;
  onClose: () => void;
  onSent: (delivery: GmailSendResult) => void;
}

function GoogleMark() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z"
      />
    </svg>
  );
}

export function StayConnectedModal({
  recipientEmail,
  logoSrc,
  logoAlt,
  onClose,
  onSent,
}: StayConnectedModalProps) {
  const [session, setSession] = useState<GmailSession>(() => getGmailSession());
  const [authBusy, setAuthBusy] = useState(false);
  const [sendBusy, setSendBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [delivery, setDelivery] = useState<GmailSendResult | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeGmailAuth((nextSession) => {
      setSession(nextSession);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!recipientEmail) return;
    setErrorMessage(null);
    setDelivery(null);
    setSession(getGmailSession());
  }, [recipientEmail]);

  useEffect(() => {
    if (!recipientEmail) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !sendBusy && !authBusy) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [recipientEmail, sendBusy, authBusy, onClose]);

  if (!recipientEmail) {
    return null;
  }

  let invitation;
  try {
    invitation = buildWelcomeInvitation(recipientEmail);
  } catch {
    return null;
  }

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setAuthBusy(true);
    try {
      const nextSession = await signInWithGmail();
      setSession(nextSession);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to sign in with Google. Please try again.',
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSwitchAccount = async () => {
    setErrorMessage(null);
    setAuthBusy(true);
    try {
      await signOutGmail();
      setSession(getGmailSession());
    } catch {
      setErrorMessage('Could not disconnect the current account. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleConfirmSend = async () => {
    setErrorMessage(null);
    setSendBusy(true);
    try {
      const result = await sendWelcomeInvitationViaGmail(invitation.to);
      setDelivery(result.delivery);
      onSent(result.delivery);
    } catch (error) {
      if (error instanceof GmailAuthError && error.code === 'TOKEN_EXPIRED') {
        setSession(getGmailSession());
      }
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Could not send the invitation email right now. Please try again.',
      );
    } finally {
      setSendBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#292019]/45 backdrop-blur-[2px]"
      onClick={() => {
        if (!sendBusy && !authBusy) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="stay-connected-modal-title"
        data-testid="stay-connected-modal"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden bg-[#FBF8F4] border border-[#E6DCD1] text-[#292019] shadow-xl"
      >
        {/* Fixed Modal Header */}
        <div className="shrink-0 flex items-start justify-between gap-4 px-6 sm:px-8 py-4 sm:py-5 bg-[#FBF8F4] border-b border-[#E6DCD1]">
          <div>
            <p className="text-[11px] font-medium tracking-[0.2em] text-[#C49A55] uppercase">
              STAY CONNECTED · DIRECT INVITATION
            </p>
            <h2
              id="stay-connected-modal-title"
              className="mt-1 font-serif text-xl sm:text-2xl font-normal text-[#292019]"
            >
              {delivery ? 'Invitation Delivered' : 'Review & Send Welcome Invitation'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={sendBusy || authBusy}
            aria-label="Close invitation modal"
            className="inline-flex items-center justify-center w-10 h-10 -mr-2 text-[#78695D] hover:text-[#292019] transition-colors cursor-pointer disabled:opacity-50"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-5 space-y-5">
          {delivery ? (
            <div className="py-8 text-center space-y-5">
              <div className="mx-auto inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#F5EEE6] border border-[#C49A55]/40 text-[#C49A55]">
                <Check size={24} strokeWidth={1.8} />
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <p className="text-[11px] font-medium tracking-[0.2em] text-[#C49A55] uppercase">
                  SENT VIA GMAIL
                </p>
                <h3 className="font-serif text-2xl text-[#292019]">
                  Welcome Message Delivered
                </h3>
                <p className="text-sm leading-relaxed text-[#78695D]">
                  Your personal RadheShyam Crystal Jewel invitation has been sent directly to{' '}
                  <span className="font-medium text-[#292019]">{delivery.recipient}</span>.
                </p>
              </div>

              <div className="pt-2 flex justify-center">
                <Button type="button" variant="primary" size="md" onClick={onClose}>
                  Return to Storefront
                </Button>
              </div>
            </div>
          ) : (
            <>
              {/* Recipient & Subject Envelope Details */}
              <div className="bg-[#F5EEE6]/65 border border-[#E6DCD1] px-4 sm:px-5 py-3.5 space-y-1.5 text-sm">
                <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3">
                  <span className="text-[11px] font-medium tracking-[0.14em] text-[#78695D] uppercase w-20 shrink-0">
                    To
                  </span>
                  <span
                    data-testid="invitation-recipient"
                    className="font-medium text-[#292019] break-all"
                  >
                    {invitation.to}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3">
                  <span className="text-[11px] font-medium tracking-[0.14em] text-[#78695D] uppercase w-20 shrink-0">
                    Subject
                  </span>
                  <span className="text-[#292019]">{invitation.subject}</span>
                </div>
              </div>

              {/* Complete Recreated Stationery Invitation Preview */}
              <article
                aria-label="Welcome invitation message preview"
                className="bg-[#FBF8F4] border border-[#E6DCD1] p-5 sm:p-7 space-y-4"
              >
                <div className="text-center pb-4 border-b border-[#E6DCD1] space-y-1.5">
                  {logoSrc && (
                    <img
                      src={logoSrc}
                      alt={logoAlt ?? 'RS Necklace and Jewellery luxury monogram logo'}
                      width={85}
                      height={72}
                      className="mx-auto w-[85px] h-[72px] object-contain"
                    />
                  )}
                  <p className="text-[10px] font-medium tracking-[0.22em] text-[#C49A55] uppercase">
                    {invitation.eyebrow}
                  </p>
                  <h3 className="font-serif text-2xl font-normal text-[#292019]">
                    {invitation.brandTitle}
                  </h3>
                  <p className="text-[11px] tracking-[0.14em] text-[#78695D] uppercase">
                    {invitation.brandSubtitle}
                  </p>
                </div>

                <div className="space-y-3.5 text-sm sm:text-[15px] leading-relaxed text-[#292019]">
                  <p className="font-serif text-xl text-[#292019]">{invitation.headline}</p>
                  <p>{invitation.greeting}</p>
                  <p className="text-[#292019]">{invitation.leadParagraph}</p>
                  {invitation.bodyParagraphs.map((paragraph) => (
                    <p key={paragraph} className="text-[#4A443D]">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="bg-[#F5EEE6]/60 border border-[#E6DCD1] p-4 sm:p-5 space-y-2.5">
                  <p className="text-[10px] font-medium tracking-[0.18em] text-[#C49A55] uppercase">
                    THE VALUE WE BRING TO YOUR JOURNEY
                  </p>
                  <ul className="divide-y divide-[#E6DCD1]">
                    {invitation.highlights.map((item) => (
                      <li key={item.title} className="py-2 first:pt-0 last:pb-0">
                        <p className="font-serif text-base text-[#292019]">{item.title}</p>
                        <p className="mt-0.5 text-xs sm:text-sm leading-relaxed text-[#78695D]">
                          {item.detail}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5 pt-1 text-sm sm:text-[15px] leading-relaxed">
                  <p className="text-[#4A443D]">{invitation.closingNote}</p>
                  <div className="pt-1">
                    <p className="text-xs sm:text-sm text-[#78695D]">{invitation.signatureLine}</p>
                    <p className="font-serif text-base text-[#292019] mt-0.5">
                      {invitation.signatureBrand}
                    </p>
                  </div>
                </div>
              </article>

              {errorMessage && (
                <div
                  role="alert"
                  className="bg-[#FDF4F2] border border-[#8C3B2B]/30 px-4 py-3 text-xs sm:text-sm text-[#8C3B2B]"
                >
                  {errorMessage}
                </div>
              )}
            </>
          )}
        </div>

        {/* Fixed Action Footer — Always visible without scrolling */}
        {!delivery && (
          <div className="shrink-0 px-6 sm:px-8 py-4 bg-[#FBF8F4] border-t border-[#E6DCD1]">
            {!session.hasAccessToken ? (
              <div className="space-y-3">
                <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#78695D]">
                  <Mail size={16} strokeWidth={1.6} className="mt-0.5 shrink-0 text-[#C49A55]" />
                  <p>
                    Sign in with Google to authorize Gmail and send this invitation directly to{' '}
                    <span className="text-[#292019] font-medium">{invitation.to}</span>. Nothing is
                    sent until you confirm.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={authBusy}
                    data-testid="google-signin-button"
                    className="inline-flex items-center justify-center gap-3 min-h-[44px] px-5 bg-[#FFFFFF] border border-[#747775] text-[#1F1F1F] text-sm font-medium tracking-[0.01em] hover:bg-[#F8F9FA] active:bg-[#F1F3F4] transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
                  >
                    <GoogleMark />
                    <span>{authBusy ? 'Connecting Google...' : 'Sign in with Google'}</span>
                  </button>

                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    onClick={onClose}
                    disabled={authBusy}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#78695D]">
                  <span>
                    Sending from Gmail:{' '}
                    <span className="font-medium text-[#292019]">
                      {session.userEmail ?? 'Connected Google Account'}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={handleSwitchAccount}
                    disabled={sendBusy || authBusy}
                    className="text-xs underline underline-offset-4 text-[#78695D] hover:text-[#292019] cursor-pointer disabled:opacity-50"
                  >
                    Switch account
                  </button>
                </div>

                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    onClick={onClose}
                    disabled={sendBusy}
                  >
                    Cancel
                  </Button>

                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={handleConfirmSend}
                    disabled={sendBusy}
                    className="gap-2"
                  >
                    <Send size={15} strokeWidth={1.6} aria-hidden="true" />
                    <span>{sendBusy ? 'Sending Invitation...' : 'Send Invitation Email'}</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
