import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import type { NavItem, ResponsiveBrandLogo } from '../data/siteConfig';
import { isNavbarScrolled, NAV_ANIMATION_TOKENS } from '../utils/navAnimations';
import { getAccountPath, getWishlistPath } from '../utils/router';
import { BrandLogo } from './BrandLogo';
import { prefersReducedMotion } from './Motion/animationConfig';
import { ensureGsapRegistered } from './Motion/AnimationProvider';

export type HeaderUtilityAction = 'search' | 'account' | 'bag';

interface HeaderProps {
  brandName: string;
  brandLogo: ResponsiveBrandLogo;
  navItems: readonly NavItem[];
  activeNavHref?: string | null;
  bagCount?: number;
  wishlistCount?: number;
  isSignedIn?: boolean;
  accountLabel?: string;
  entranceReady?: boolean;
  onUtilityOpen: (action: HeaderUtilityAction) => void;
  onNavigateHref?: (href: string) => void;
  onNavigateWishlist?: () => void;
  onNavigateAccount?: () => void;
}

export function Header({
  brandName,
  brandLogo,
  navItems,
  activeNavHref = null,
  bagCount = 0,
  wishlistCount = 0,
  isSignedIn = false,
  accountLabel,
  entranceReady = true,
  onUtilityOpen,
  onNavigateHref,
  onNavigateWishlist,
  onNavigateAccount,
}: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState<boolean>(() =>
    typeof window !== 'undefined' ? isNavbarScrolled(window.scrollY) : false,
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileMenuMounted, setMobileMenuMounted] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const hasPlayedEntranceRef = useRef(false);
  const menuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const mobileOverlayRef = useRef<HTMLDivElement | null>(null);
  const mobileBackdropRef = useRef<HTMLDivElement | null>(null);
  const mobilePanelRef = useRef<HTMLDivElement | null>(null);
  const mobileTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const wasMobileOpenRef = useRef(false);
  const shouldRestoreFocusRef = useRef(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafPending = false;

    const syncScrollState = () => {
      rafPending = false;
      const scrolled = isNavbarScrolled(window.scrollY);
      setIsScrolled((prev) => (prev === scrolled ? prev : scrolled));
    };

    const handleScroll = () => {
      if (rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(syncScrollState);
    };

    syncScrollState();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    window.addEventListener('pageshow', syncScrollState);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      window.removeEventListener('pageshow', syncScrollState);
    };
  }, []);

  // Controlled single-run GSAP timeline entrance animation for the four desktop navigation links
  useEffect(() => {
    if (!entranceReady) return;
    if (hasPlayedEntranceRef.current || prefersReducedMotion()) {
      hasPlayedEntranceRef.current = true;
      return;
    }

    const headerEl = headerRef.current;
    if (!headerEl) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const links = headerEl.querySelectorAll<HTMLElement>('.desktop-nav-link');
      if (links.length === 0) return;

      hasPlayedEntranceRef.current = true;
      const entranceTl = gsap.timeline({
        defaults: { ease: NAV_ANIMATION_TOKENS.entrance.ease },
      });

      entranceTl.fromTo(
        links,
        {
          opacity: NAV_ANIMATION_TOKENS.entrance.initialOpacity,
          y: NAV_ANIMATION_TOKENS.entrance.initialY,
        },
        {
          opacity: 1,
          y: 0,
          duration: NAV_ANIMATION_TOKENS.entrance.durationSec,
          stagger: NAV_ANIMATION_TOKENS.entrance.staggerSec,
          clearProps: 'transform,opacity',
        },
      );
    }, headerRef);

    return () => {
      ctx.revert();
    };
  }, [entranceReady]);

  const openMobileMenu = useCallback(() => {
    shouldRestoreFocusRef.current = true;
    setMobileMenuMounted(true);
    setMobileMenuOpen(true);
  }, []);

  const closeMobileMenu = useCallback((options?: { restoreFocus?: boolean }) => {
    shouldRestoreFocusRef.current = options?.restoreFocus ?? true;
    setMobileMenuOpen(false);
  }, []);

  useEffect(() => {
    if (!mobileMenuMounted || typeof document === 'undefined') return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuMounted]);

  useEffect(() => {
    if (!mobileMenuMounted || typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(min-width: 768px)');

    const handleBreakpointChange = (event: MediaQueryListEvent | MediaQueryList) => {
      if (event.matches) {
        shouldRestoreFocusRef.current = false;
        wasMobileOpenRef.current = false;
        setMobileMenuOpen(false);
        setMobileMenuMounted(false);
      }
    };

    handleBreakpointChange(mediaQuery);
    mediaQuery.addEventListener('change', handleBreakpointChange);
    return () => {
      mediaQuery.removeEventListener('change', handleBreakpointChange);
    };
  }, [mobileMenuMounted]);

  useEffect(() => {
    if (!mobileMenuMounted) return;

    const backdropEl = mobileBackdropRef.current;
    const panelEl = mobilePanelRef.current;
    if (!backdropEl || !panelEl) return;

    const reducedMotion = prefersReducedMotion();
    const linkEls = panelEl.querySelectorAll<HTMLElement>('.mobile-nav-link');

    if (mobileTimelineRef.current) {
      mobileTimelineRef.current.kill();
      mobileTimelineRef.current = null;
    }

    if (mobileMenuOpen) {
      wasMobileOpenRef.current = true;

      if (reducedMotion) {
        gsap.set(backdropEl, { opacity: 1 });
        gsap.set(panelEl, { opacity: 1, x: 0 });
        gsap.set(linkEls, { opacity: 1, y: 0 });
        closeButtonRef.current?.focus();
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          closeButtonRef.current?.focus();
        },
      });
      mobileTimelineRef.current = tl;

      tl.fromTo(
        backdropEl,
        { opacity: 0 },
        {
          opacity: 1,
          duration: NAV_ANIMATION_TOKENS.mobileMenu.backdropDurationSec,
          ease: 'power2.out',
        },
        0,
      )
        .fromTo(
          panelEl,
          { opacity: 0, x: 24 },
          {
            opacity: 1,
            x: 0,
            duration: NAV_ANIMATION_TOKENS.mobileMenu.panelDurationSec,
            ease: 'power3.out',
            clearProps: 'transform',
          },
          0.02,
        )
        .fromTo(
          linkEls,
          { opacity: 0, y: NAV_ANIMATION_TOKENS.mobileMenu.linkYOffset },
          {
            opacity: 1,
            y: 0,
            duration: 0.34,
            stagger: NAV_ANIMATION_TOKENS.mobileMenu.linkStaggerSec,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          0.08,
        );
    } else if (wasMobileOpenRef.current) {
      wasMobileOpenRef.current = false;

      if (reducedMotion) {
        setMobileMenuMounted(false);
        if (shouldRestoreFocusRef.current) {
          menuTriggerRef.current?.focus();
        }
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          mobileTimelineRef.current = null;
          setMobileMenuMounted(false);
          if (shouldRestoreFocusRef.current) {
            menuTriggerRef.current?.focus();
          }
        },
      });
      mobileTimelineRef.current = tl;

      tl.to(
        linkEls,
        {
          opacity: 0,
          y: NAV_ANIMATION_TOKENS.mobileMenu.linkYOffset,
          duration: 0.16,
          stagger: { each: 0.03, from: 'end' },
          ease: 'power2.in',
        },
        0,
      )
        .to(
          panelEl,
          {
            opacity: 0,
            x: 24,
            duration: NAV_ANIMATION_TOKENS.mobileMenu.exitDurationSec,
            ease: 'power2.in',
          },
          0.04,
        )
        .to(
          backdropEl,
          {
            opacity: 0,
            duration: NAV_ANIMATION_TOKENS.mobileMenu.exitDurationSec,
            ease: 'power2.in',
          },
          0.04,
        );
    }

    return () => {
      if (mobileTimelineRef.current) {
        mobileTimelineRef.current.kill();
        mobileTimelineRef.current = null;
      }
    };
  }, [mobileMenuMounted, mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuMounted || !mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMobileMenu();
        return;
      }

      if (event.key !== 'Tab' || !mobilePanelRef.current) return;
      const focusables = mobilePanelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuMounted, mobileMenuOpen, closeMobileMenu]);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    fromMobileMenu: boolean = false,
  ) => {
    if (
      !onNavigateHref ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      if (fromMobileMenu) {
        closeMobileMenu({ restoreFocus: false });
      }
      return;
    }

    event.preventDefault();
    if (fromMobileMenu) {
      closeMobileMenu({ restoreFocus: false });
    }
    onNavigateHref(href);
  };

  const handleAccountClick = (event?: React.MouseEvent<HTMLAnchorElement>) => {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) {
      if (mobileMenuOpen) closeMobileMenu({ restoreFocus: false });
      return;
    }
    event?.preventDefault();
    if (mobileMenuOpen) closeMobileMenu({ restoreFocus: false });
    if (onNavigateAccount) {
      onNavigateAccount();
    } else {
      onUtilityOpen('account');
    }
  };

  const handleWishlistClick = (event?: React.MouseEvent<HTMLAnchorElement>) => {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) {
      if (mobileMenuOpen) closeMobileMenu({ restoreFocus: false });
      return;
    }
    event?.preventDefault();
    if (mobileMenuOpen) closeMobileMenu({ restoreFocus: false });
    onNavigateWishlist?.();
  };

  const handleMobileUtility = (action: 'search' | 'bag' | 'wishlist' | 'account') => {
    closeMobileMenu({ restoreFocus: false });
    if (action === 'wishlist') {
      onNavigateWishlist?.();
    } else if (action === 'account') {
      if (onNavigateAccount) {
        onNavigateAccount();
      } else {
        onUtilityOpen('account');
      }
    } else {
      onUtilityOpen(action);
    }
  };

  return (
    <>
      <header
        ref={headerRef}
        data-scrolled={isScrolled ? 'true' : 'false'}
        className={`sticky top-0 z-40 w-full text-[#292019] transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-out ${
          isScrolled
            ? 'bg-[#FBF8F4]/92 backdrop-blur-[14px] border-b border-[#E6DCD1] shadow-[0_10px_28px_-16px_rgba(41,32,25,0.16)]'
            : 'bg-[#FBF8F4]/95 border-b border-[#E6DCD1]/75 shadow-none'
        }`}
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-2 min-[601px]:py-2.5 min-[1025px]:py-2 flex items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] gap-3 md:gap-6 lg:gap-8">
          {/* Left Zone: Existing RS Necklace & Jewellery Brand Logo */}
          <div className="flex items-center justify-self-start shrink-0">
            <a
              href="/"
              onClick={(event) => handleLinkClick(event, '/')}
              aria-label={`${brandName} — SR Necklaces & More Home`}
              className="inline-flex items-center shrink-0 rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F4]"
            >
              <BrandLogo logo={brandLogo} priority />
            </a>
          </div>

          {/* Center Zone: Exact 4 Primary Navigation Links (Tablet & Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center justify-self-center gap-6 lg:gap-10 xl:gap-12"
          >
            {navItems.map((item) => {
              const isActive = activeNavHref === item.href;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  data-active={isActive ? 'true' : 'false'}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(event) => handleLinkClick(event, item.href)}
                  className="desktop-nav-link nav-link-luxury inline-flex items-center text-[length:var(--type-nav-size)] tracking-[0.02em] py-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FBF8F4]"
                >
                  <span>{item.label}</span>
                  <span aria-hidden="true" className="nav-link-underline" />
                </a>
              );
            })}
          </nav>

          {/* Right Zone: Hairline Divider + Search, Account, Wishlist, Shopping Bag (gold badge) & Mobile Trigger */}
          <div className="flex items-center justify-self-end gap-0.5 sm:gap-1 md:pl-5 lg:pl-6 md:border-l md:border-[#E6DCD1] shrink-0">
            <button
              type="button"
              onClick={() => {
                if (mobileMenuOpen) closeMobileMenu({ restoreFocus: false });
                onUtilityOpen('search');
              }}
              aria-label="Search collection"
              className="header-utility-btn inline-flex items-center justify-center w-9 sm:w-10 h-10 rounded-full text-[#292019]/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F4]"
            >
              <Search size={18} strokeWidth={1.65} />
            </button>

            <a
              href={getAccountPath()}
              onClick={handleAccountClick}
              aria-label={accountLabel ? `User account (${accountLabel})` : 'User account'}
              className="header-utility-btn relative hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full text-[#292019]/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F4]"
            >
              <User size={19} strokeWidth={1.65} />
              {isSignedIn && (
                <span
                  aria-hidden="true"
                  className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#C49A55]"
                />
              )}
            </a>

            <a
              href={getWishlistPath()}
              onClick={handleWishlistClick}
              aria-label={wishlistCount > 0 ? `Wishlist (${wishlistCount} saved)` : 'Wishlist'}
              data-testid="header-wishlist-link"
              className="header-utility-btn relative inline-flex items-center justify-center w-9 sm:w-10 h-10 rounded-full text-[#292019]/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F4]"
            >
              <Heart size={19} strokeWidth={1.65} />
              {wishlistCount > 0 && (
                <span
                  aria-hidden="true"
                  data-testid="header-wishlist-badge"
                  className="absolute top-1 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#402309] text-[#FBF8F4] text-[10px] font-bold leading-none flex items-center justify-center tabular-nums"
                >
                  {wishlistCount}
                </span>
              )}
            </a>

            <button
              type="button"
              onClick={() => {
                if (mobileMenuOpen) closeMobileMenu({ restoreFocus: false });
                onUtilityOpen('bag');
              }}
              aria-label={bagCount > 0 ? `Shopping bag (${bagCount} items)` : 'Shopping bag'}
              data-testid="header-bag-button"
              className="header-utility-btn relative inline-flex items-center justify-center w-9 sm:w-10 h-10 rounded-full text-[#292019]/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F4]"
            >
              <ShoppingBag size={19} strokeWidth={1.65} />
              {bagCount > 0 && (
                <span
                  aria-hidden="true"
                  data-testid="header-bag-badge"
                  className="absolute top-1 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#C49A55] text-[#FBF8F4] text-[10px] font-bold leading-none flex items-center justify-center tabular-nums"
                >
                  {bagCount}
                </span>
              )}
            </button>

            <button
              ref={menuTriggerRef}
              type="button"
              onClick={() => (mobileMenuOpen ? closeMobileMenu() : openMobileMenu())}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              className="header-utility-btn md:hidden inline-flex items-center justify-center w-10 h-10 -mr-1 rounded-full text-[#292019] cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F4]"
            >
              {mobileMenuOpen ? <X size={21} strokeWidth={1.6} /> : <Menu size={21} strokeWidth={1.6} />}
            </button>
          </div>
        </div>
      </header>

      {/* Responsive Mobile Navigation Drawer (Portal outside header) */}
      {mobileMenuMounted &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={mobileOverlayRef}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            data-lenis-prevent
            className="md:hidden fixed inset-0 z-50 flex justify-end"
          >
            <div
              ref={mobileBackdropRef}
              aria-hidden="true"
              onClick={() => closeMobileMenu()}
              className="fixed inset-0 bg-[#292019]/35 backdrop-blur-[3px]"
            />

            <div
              ref={mobilePanelRef}
              data-lenis-prevent
              className="relative z-10 w-full max-w-[340px] h-full bg-[#FBF8F4] border-l border-[#E6DCD1] shadow-[-16px_0_40px_-16px_rgba(41,32,25,0.22)] flex flex-col justify-between px-6 py-6 overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-[#E6DCD1]">
                  <span className="font-[family-name:var(--font-nav)] text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C49A55]">
                    {brandName}
                  </span>
                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={() => closeMobileMenu()}
                    aria-label="Close navigation menu"
                    className="inline-flex items-center justify-center w-11 h-11 -mr-2 rounded-full text-[#292019] active:text-[#A96C20] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
                  >
                    <X size={21} strokeWidth={1.6} />
                  </button>
                </div>

                <nav aria-label="Mobile primary navigation" className="mt-4">
                  <ul className="flex flex-col divide-y divide-[#E6DCD1]">
                    {navItems.map((item) => {
                      const isActive = activeNavHref === item.href;
                      return (
                        <li key={item.label}>
                          <a
                            href={item.href}
                            aria-current={isActive ? 'page' : undefined}
                            onClick={(event) => handleLinkClick(event, item.href, true)}
                            className={`mobile-nav-link flex items-center justify-between min-h-[52px] font-[family-name:var(--font-nav)] text-base font-semibold tracking-[0.02em] transition-colors duration-200 active:text-[#A96C20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] ${
                              isActive ? 'text-[#402309]' : 'text-[#292019]'
                            }`}
                          >
                            <span>{item.label}</span>
                            <span
                              aria-hidden="true"
                              className={`h-[1.5px] transition-all duration-300 ${
                                isActive ? 'w-6 bg-[#C49A55]' : 'w-3 bg-[#E6DCD1]'
                              }`}
                            />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>

              <div className="pt-6 border-t border-[#E6DCD1] space-y-2.5">
                <p className="font-[family-name:var(--font-nav)] text-[11px] font-semibold uppercase tracking-[0.18em] text-[#78695D] pb-1">
                  Atelier Concierge
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleMobileUtility('search')}
                    className="flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-[8px] border border-[#E6DCD1] bg-[#F5EEE6]/60 text-[#292019] active:border-[#C49A55] font-[family-name:var(--font-nav)] text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
                  >
                    <Search size={16} strokeWidth={1.6} />
                    <span>Search</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMobileUtility('wishlist')}
                    className="flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-[8px] border border-[#E6DCD1] bg-[#F5EEE6]/60 text-[#292019] active:border-[#C49A55] font-[family-name:var(--font-nav)] text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
                  >
                    <Heart size={16} strokeWidth={1.6} />
                    <span>Wishlist{wishlistCount > 0 ? ` (${wishlistCount})` : ''}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMobileUtility('bag')}
                    className="flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-[8px] border border-[#E6DCD1] bg-[#F5EEE6]/60 text-[#292019] active:border-[#C49A55] font-[family-name:var(--font-nav)] text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
                  >
                    <ShoppingBag size={16} strokeWidth={1.6} />
                    <span>Bag{bagCount > 0 ? ` (${bagCount})` : ''}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMobileUtility('account')}
                    className="flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-[8px] border border-[#E6DCD1] bg-[#F5EEE6]/60 text-[#292019] active:border-[#C49A55] font-[family-name:var(--font-nav)] text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
                  >
                    <User size={16} strokeWidth={1.6} />
                    <span>{isSignedIn ? 'Account' : 'Sign In'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
