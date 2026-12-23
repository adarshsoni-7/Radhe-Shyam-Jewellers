/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Button } from './components/Button';
import { CartDrawer } from './components/Cart/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header, type HeaderUtilityAction } from './components/Header';
import { InnerPageNavBar } from './components/InnerPageNavBar';
import { AnimationProvider, useSmoothScroll } from './components/Motion/AnimationProvider';
import { BrandEntrance } from './components/Motion/BrandEntrance';
import { prefersReducedMotion } from './components/Motion/animationConfig';
import { UtilityDrawer, type DrawerState } from './components/UtilityDrawer';
import {
  detectAutomatedCrawler,
  readSessionEntranceShown,
  shouldRunBrandEntrance,
} from './utils/entranceExperience';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { FEATURED_PRODUCTS, type Product } from './data/products';
import { SITE_CONFIG, type SupportTopic } from './data/siteConfig';
import { useAuth } from './hooks/useAuth';
import { useCart } from './hooks/useCart';
import { useWishlist } from './hooks/useWishlist';
import { Home } from './pages/Home';
import {
  getRouteTransitionKey,
  NAV_ANIMATION_TOKENS,
  resolveActiveNavHref,
} from './utils/navAnimations';
import {
  buildNextHistoryState,
  canNavigateBackInApp,
  ensureInitialHistoryState,
  readEntryScrollPosition,
  resolveInnerPageNavigation,
  saveEntryScrollPosition,
  type BreadcrumbNavTarget,
  type RsHistoryState,
} from './utils/navigationHistory';
import {
  getAccountPath,
  getAdminPath,
  getCartPath,
  getCheckoutPath,
  getCollectionsPath,
  getOrderConfirmationPath,
  getProductPath,
  getShopPath,
  getTrackOrderPath,
  getWishlistPath,
  parseAppRoute,
  type AppRoute,
} from './utils/router';

const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage })),
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })),
);
const CartPage = lazy(() =>
  import('./pages/CartPage').then((m) => ({ default: m.CartPage })),
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })),
);
const CollectionsPage = lazy(() =>
  import('./pages/CollectionsPage').then((m) => ({ default: m.CollectionsPage })),
);
const OrderConfirmationPage = lazy(() =>
  import('./pages/OrderConfirmationPage').then((m) => ({ default: m.OrderConfirmationPage })),
);
const OrderTrackingPage = lazy(() =>
  import('./pages/OrderTrackingPage').then((m) => ({ default: m.OrderTrackingPage })),
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })),
);
const ShopPage = lazy(() =>
  import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })),
);
const WishlistPage = lazy(() =>
  import('./pages/WishlistPage').then((m) => ({ default: m.WishlistPage })),
);

function AppShell() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseAppRoute(window.location.pathname, window.location.search),
  );
  const [displayedRoute, setDisplayedRoute] = useState<AppRoute>(() =>
    parseAppRoute(window.location.pathname, window.location.search),
  );
  const [historyStateSnapshot, setHistoryStateSnapshot] = useState<RsHistoryState>(() => {
    const initialHash = window.location.hash.replace(/^#/, '').trim() || undefined;
    return ensureInitialHistoryState(window.history.state, initialHash).state;
  });
  const [activeSectionHash, setActiveSectionHash] = useState<string>(() => {
    const initialHash = window.location.hash.replace(/^#/, '').trim();
    return initialHash || 'home';
  });
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [entranceActive, setEntranceActive] = useState<boolean>(() =>
    shouldRunBrandEntrance({
      isHomeRoute: parseAppRoute(window.location.pathname, window.location.search).page === 'home',
      reducedMotion: prefersReducedMotion(),
      sessionAlreadyShown: readSessionEntranceShown(),
      isCrawler: detectAutomatedCrawler(),
    }),
  );
  const [heroRevealReady, setHeroRevealReady] = useState<boolean>(() => !entranceActive);

  const mainRef = useRef<HTMLElement | null>(null);
  const transitionIdRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const isFadingOutRef = useRef(false);
  const pendingHomeHashRef = useRef<string | undefined>(undefined);
  const pendingRestoreScrollYRef = useRef<number | null>(null);
  const currentEntryIdRef = useRef<string>(
    historyStateSnapshot.rsNav?.entryId ?? 'initial-entry',
  );

  const { scrollToTop, scrollToY, scrollToElement, refreshScrollTriggers } = useSmoothScroll();
  const { user, profile } = useAuth();
  const { itemCount, openDrawer, closeDrawer, addToCart } = useCart();
  const { wishlistCount } = useWishlist();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const initialHash = window.location.hash.replace(/^#/, '').trim() || undefined;
    const ensured = ensureInitialHistoryState(window.history.state, initialHash);
    currentEntryIdRef.current = ensured.meta.entryId;
    if (ensured.wasMissing) {
      window.history.replaceState(ensured.state, '', window.location.href);
    }
    setHistoryStateSnapshot(ensured.state);

    return () => {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'auto';
      }
    };
  }, []);

  useEffect(() => {
    let rafPending = false;
    const handleScroll = () => {
      if (isTransitioningRef.current || rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(() => {
        rafPending = false;
        if (!isTransitioningRef.current && currentEntryIdRef.current) {
          saveEntryScrollPosition(currentEntryIdRef.current, window.scrollY);
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToHash = useCallback(
    (hash?: string, immediate: boolean = false) => {
      if (!hash || hash === 'home') {
        setActiveSectionHash('home');
        scrollToTop({ immediate });
        return;
      }
      setActiveSectionHash(hash);
      requestAnimationFrame(() => {
        scrollToElement(hash, { immediate });
      });
    },
    [scrollToElement, scrollToTop],
  );

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const nextRoute = parseAppRoute(window.location.pathname, window.location.search);
      const nextHash = window.location.hash.replace(/^#/, '').trim();
      const ensured = ensureInitialHistoryState(event.state, nextHash || undefined);

      currentEntryIdRef.current = ensured.meta.entryId;
      setHistoryStateSnapshot(ensured.state);

      const savedScrollY = readEntryScrollPosition(ensured.meta.entryId);

      if (nextRoute.page === 'home') {
        setActiveSectionHash(nextHash || 'home');
      }

      const targetKey = getRouteTransitionKey(nextRoute);
      const currentKey = getRouteTransitionKey(displayedRoute);

      if (targetKey === currentKey) {
        if (savedScrollY !== null) {
          scrollToY(savedScrollY, { immediate: true });
        } else if (nextRoute.page === 'home') {
          scrollToHash(nextHash || 'home');
        }
        return;
      }

      pendingHomeHashRef.current = undefined;
      pendingRestoreScrollYRef.current = savedScrollY;
      setRoute(nextRoute);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [displayedRoute, scrollToHash, scrollToY]);

  useEffect(() => {
    const targetKey = getRouteTransitionKey(route);
    const currentKey = getRouteTransitionKey(displayedRoute);
    if (targetKey === currentKey) {
      if (isFadingOutRef.current) {
        ++transitionIdRef.current;
        isFadingOutRef.current = false;
        isTransitioningRef.current = false;
        const mainEl = mainRef.current;
        if (mainEl) {
          gsap.killTweensOf(mainEl);
          gsap.set(mainEl, { clearProps: 'transform,opacity' });
        }
      }
      return;
    }

    const mainEl = mainRef.current;
    const token = ++transitionIdRef.current;
    isTransitioningRef.current = true;
    isFadingOutRef.current = true;

    const commitSwapAndRestoreScroll = () => {
      isFadingOutRef.current = false;
      const restoreY = pendingRestoreScrollYRef.current;
      const pendingHash = pendingHomeHashRef.current;
      pendingRestoreScrollYRef.current = null;
      pendingHomeHashRef.current = undefined;

      setDisplayedRoute(route);

      const applyScrollTarget = () => {
        if (restoreY !== null) {
          scrollToY(restoreY, { immediate: true });
        } else if (route.page === 'home' && pendingHash) {
          scrollToHash(pendingHash, false);
        } else {
          scrollToTop({ immediate: true });
        }
      };

      applyScrollTarget();

      requestAnimationFrame(() => {
        if (transitionIdRef.current !== token) return;
        if (restoreY !== null) {
          scrollToY(restoreY, { immediate: true });
        }
        requestAnimationFrame(() => {
          if (transitionIdRef.current !== token) return;
          isTransitioningRef.current = false;
          refreshScrollTriggers();
        });
      });
    };

    if (!mainEl || prefersReducedMotion()) {
      commitSwapAndRestoreScroll();
      return;
    }

    gsap.killTweensOf(mainEl);

    gsap.to(mainEl, {
      opacity: 0,
      y: -6,
      duration: NAV_ANIMATION_TOKENS.routeTransition.fadeOutDurationSec,
      ease: 'power2.in',
      onComplete: () => {
        if (transitionIdRef.current !== token) return;
        commitSwapAndRestoreScroll();
        requestAnimationFrame(() => {
          if (transitionIdRef.current !== token || !mainRef.current) return;
          gsap.fromTo(
            mainRef.current,
            {
              opacity: 0,
              y: NAV_ANIMATION_TOKENS.routeTransition.yOffsetPx,
            },
            {
              opacity: 1,
              y: 0,
              duration: NAV_ANIMATION_TOKENS.routeTransition.fadeInDurationSec,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              onComplete: () => {
                if (transitionIdRef.current === token) {
                  refreshScrollTriggers();
                }
              },
            },
          );
        });
      },
    });
  }, [
    route,
    displayedRoute,
    scrollToHash,
    scrollToTop,
    scrollToY,
    refreshScrollTriggers,
  ]);

  useEffect(() => {
    const mainEl = mainRef.current;
    return () => {
      ++transitionIdRef.current;
      isFadingOutRef.current = false;
      isTransitioningRef.current = false;
      if (mainEl) {
        gsap.killTweensOf(mainEl);
        gsap.set(mainEl, { clearProps: 'transform,opacity' });
      }
    };
  }, []);

  useEffect(() => {
    if (displayedRoute.page !== 'home' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const sectionIds = ['home', 'collection', 'collection-carousel', 'our-story'];
    const observedEls = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (observedEls.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveSectionHash(visible[0].target.id);
        }
      },
      {
        rootMargin: '-28% 0px -52% 0px',
        threshold: [0.1, 0.35, 0.6],
      },
    );

    for (const el of observedEls) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [displayedRoute.page]);

  useEffect(() => {
    if (displayedRoute.page !== 'home') return;
    const rawHash = window.location.hash.replace(/^#/, '').trim();
    if (!rawHash || rawHash === 'home') return;
    const timer = window.setTimeout(() => {
      scrollToElement(rawHash);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [displayedRoute.page, scrollToElement]);

  const pushHistoryEntry = useCallback(
    (nextUrl: string, originSectionHash?: string) => {
      saveEntryScrollPosition(currentEntryIdRef.current, window.scrollY);
      const { state: nextState, meta } = buildNextHistoryState(
        window.history.state,
        originSectionHash,
      );
      window.history.pushState(nextState, '', nextUrl);
      currentEntryIdRef.current = meta.entryId;
      setHistoryStateSnapshot(nextState);
    },
    [],
  );

  const navigateHome = useCallback(
    (hash?: string) => {
      const normalizedHash = hash?.replace(/^#/, '').trim() || undefined;
      const nextUrl = normalizedHash ? `/#${normalizedHash}` : '/';
      const currentFullUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

      if (currentFullUrl !== nextUrl) {
        pushHistoryEntry(nextUrl, normalizedHash || 'home');
      }

      if (route.page !== 'home') {
        pendingRestoreScrollYRef.current = null;
        pendingHomeHashRef.current = normalizedHash;
        setActiveSectionHash(normalizedHash || 'home');
        setRoute({ page: 'home' });
        return;
      }

      scrollToHash(normalizedHash, false);
    },
    [route.page, pushHistoryEntry, scrollToHash],
  );

  const navigateCollections = useCallback(() => {
    const nextPath = getCollectionsPath();
    if (window.location.pathname !== nextPath) {
      pushHistoryEntry(nextPath);
    }
    pendingRestoreScrollYRef.current = null;
    setRoute({ page: 'collections' });
  }, [pushHistoryEntry]);

  const navigateShop = useCallback(
    (collection?: string) => {
      const nextUrl = getShopPath(collection);
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (currentUrl !== nextUrl) {
        pushHistoryEntry(nextUrl);
      }
      pendingRestoreScrollYRef.current = null;
      setRoute(collection ? { page: 'shop', collection } : { page: 'shop' });
    },
    [pushHistoryEntry],
  );

  const navigateWishlist = useCallback(() => {
    const nextPath = getWishlistPath();
    if (window.location.pathname !== nextPath) {
      pushHistoryEntry(nextPath);
    }
    pendingRestoreScrollYRef.current = null;
    setRoute({ page: 'wishlist' });
  }, [pushHistoryEntry]);

  const navigateTrackOrder = useCallback(
    (orderId?: string) => {
      const nextUrl = getTrackOrderPath(orderId);
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (currentUrl !== nextUrl) {
        pushHistoryEntry(nextUrl);
      }
      pendingRestoreScrollYRef.current = null;
      setRoute(orderId ? { page: 'track-order', orderId } : { page: 'track-order' });
    },
    [pushHistoryEntry],
  );

  const navigateProduct = useCallback(
    (slug: string) => {
      const nextPath = getProductPath(slug);
      const originSection =
        route.page === 'home'
          ? activeSectionHash
          : historyStateSnapshot.rsNav?.originSectionHash;

      if (window.location.pathname !== nextPath) {
        pushHistoryEntry(nextPath, originSection);
      }
      pendingRestoreScrollYRef.current = null;
      setRoute({ page: 'product', slug });
    },
    [route.page, activeSectionHash, historyStateSnapshot.rsNav?.originSectionHash, pushHistoryEntry],
  );

  const navigateCart = useCallback(() => {
    const nextPath = getCartPath();
    if (window.location.pathname !== nextPath) {
      pushHistoryEntry(nextPath);
    }
    pendingRestoreScrollYRef.current = null;
    setRoute({ page: 'cart' });
  }, [pushHistoryEntry]);

  const navigateCheckout = useCallback(() => {
    const nextPath = getCheckoutPath();
    if (window.location.pathname !== nextPath) {
      pushHistoryEntry(nextPath);
    }
    pendingRestoreScrollYRef.current = null;
    setRoute({ page: 'checkout' });
  }, [pushHistoryEntry]);

  const navigateAccount = useCallback(() => {
    const nextPath = getAccountPath();
    if (window.location.pathname !== nextPath) {
      pushHistoryEntry(nextPath);
    }
    pendingRestoreScrollYRef.current = null;
    setRoute({ page: 'account' });
  }, [pushHistoryEntry]);

  const navigateAdmin = useCallback(() => {
    const nextPath = getAdminPath();
    if (window.location.pathname !== nextPath) {
      pushHistoryEntry(nextPath);
    }
    pendingRestoreScrollYRef.current = null;
    setRoute({ page: 'admin' });
  }, [pushHistoryEntry]);

  const navigateOrderConfirmation = useCallback(
    (orderId: string) => {
      const nextPath = getOrderConfirmationPath(orderId);
      if (window.location.pathname !== nextPath) {
        pushHistoryEntry(nextPath);
      }
      pendingRestoreScrollYRef.current = null;
      setRoute({ page: 'order-confirmation', orderId });
    },
    [pushHistoryEntry],
  );

  // Unified SPA href router used by Header, Footer, Hero, and Editorial CTAs
  const navigateHref = useCallback(
    (rawHref: string) => {
      const href = rawHref.trim();
      if (!href || href === '/' || href === '/#home') {
        navigateHome();
        return;
      }
      if (href.startsWith('/#')) {
        navigateHome(href.slice(2));
        return;
      }
      const [pathname, search = ''] = href.split('?');
      const parsed = parseAppRoute(pathname, search);
      switch (parsed.page) {
        case 'home':
          navigateHome();
          break;
        case 'collections':
          navigateCollections();
          break;
        case 'shop':
          navigateShop(parsed.collection);
          break;
        case 'wishlist':
          navigateWishlist();
          break;
        case 'track-order':
          navigateTrackOrder(parsed.orderId);
          break;
        case 'cart':
          navigateCart();
          break;
        case 'checkout':
          navigateCheckout();
          break;
        case 'account':
          navigateAccount();
          break;
        case 'admin':
          navigateAdmin();
          break;
        case 'product':
          navigateProduct(parsed.slug);
          break;
        case 'order-confirmation':
          navigateOrderConfirmation(parsed.orderId);
          break;
        default:
          navigateHome();
      }
    },
    [
      navigateHome,
      navigateCollections,
      navigateShop,
      navigateWishlist,
      navigateTrackOrder,
      navigateCart,
      navigateCheckout,
      navigateAccount,
      navigateAdmin,
      navigateProduct,
      navigateOrderConfirmation,
    ],
  );

  const handleSelectProduct = useCallback(
    (product: Product) => {
      navigateProduct(product.slug);
    },
    [navigateProduct],
  );

  const navigateBreadcrumbTarget = useCallback(
    (target: BreadcrumbNavTarget) => {
      switch (target.type) {
        case 'collections':
          navigateCollections();
          break;
        case 'shop':
          navigateShop(target.collection);
          break;
        case 'wishlist':
          navigateWishlist();
          break;
        case 'track-order':
          navigateTrackOrder(target.orderId);
          break;
        case 'cart':
          navigateCart();
          break;
        case 'account':
          navigateAccount();
          break;
        default:
          navigateHome(target.hash);
      }
    },
    [
      navigateCollections,
      navigateShop,
      navigateWishlist,
      navigateTrackOrder,
      navigateCart,
      navigateAccount,
      navigateHome,
    ],
  );

  const innerPageNavigation = useMemo(
    () => resolveInnerPageNavigation(displayedRoute, FEATURED_PRODUCTS, historyStateSnapshot),
    [displayedRoute, historyStateSnapshot],
  );

  const handleContextualBack = useCallback(() => {
    if (canNavigateBackInApp(window.history.state)) {
      window.history.back();
      return;
    }

    if (innerPageNavigation) {
      navigateBreadcrumbTarget(innerPageNavigation.backFallbackTarget);
      return;
    }

    navigateShop();
  }, [innerPageNavigation, navigateBreadcrumbTarget, navigateShop]);

  const handleUtilityOpen = useCallback(
    (action: HeaderUtilityAction) => {
      if (action === 'bag') {
        setDrawer(null);
        openDrawer();
        return;
      }
      closeDrawer();
      setDrawer({ type: action });
    },
    [openDrawer, closeDrawer],
  );

  const handleOpenSupport = useCallback(
    (topic: SupportTopic) => {
      closeDrawer();
      setDrawer({ type: 'support', topic });
    },
    [closeDrawer],
  );

  const handleOpenPolicy = useCallback(
    (topicId: string) => {
      const matched = SITE_CONFIG.supportTopics.find((topic) => topic.id === topicId);
      if (matched) {
        closeDrawer();
        setDrawer({ type: 'support', topic: matched });
      }
    },
    [closeDrawer],
  );

  const activeNavHref = useMemo(
    () => resolveActiveNavHref(displayedRoute, activeSectionHash),
    [displayedRoute, activeSectionHash],
  );

  const handleEntranceHeroStart = useCallback(() => {
    setHeroRevealReady(true);
  }, []);

  const handleEntranceComplete = useCallback(() => {
    setHeroRevealReady(true);
    setEntranceActive(false);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8F4] text-[#292019] overflow-x-clip">
      <BrandEntrance
        logoSrc={SITE_CONFIG.brandLogo.desktopSrc}
        logoAlt={SITE_CONFIG.brandLogo.alt}
        active={entranceActive}
        onHeroRevealStart={handleEntranceHeroStart}
        onComplete={handleEntranceComplete}
      />

      <AnnouncementBar message={SITE_CONFIG.announcement} />

      <Header
        brandName={SITE_CONFIG.brandName}
        brandLogo={SITE_CONFIG.brandLogo}
        navItems={SITE_CONFIG.navigation}
        activeNavHref={activeNavHref}
        bagCount={itemCount}
        wishlistCount={wishlistCount}
        isSignedIn={Boolean(user)}
        accountLabel={profile?.fullName || user?.displayName || undefined}
        entranceReady={heroRevealReady}
        onUtilityOpen={handleUtilityOpen}
        onNavigateHref={navigateHref}
        onNavigateWishlist={navigateWishlist}
        onNavigateAccount={navigateAccount}
      />

      <main ref={mainRef} className="flex-1">
        <InnerPageNavBar
          navigation={innerPageNavigation}
          onBack={handleContextualBack}
          onNavigateTarget={navigateBreadcrumbTarget}
        />

        {displayedRoute.page === 'home' && (
          <Home
            entranceReady={heroRevealReady}
            onSelectProduct={handleSelectProduct}
            onNavigateHref={navigateHref}
          />
        )}

        <Suspense
          fallback={
            <div
              role="status"
              aria-live="polite"
              className="w-full min-h-[60vh] bg-[#FBF8F4] flex flex-col items-center justify-center px-6 py-24 text-center"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C49A55]">
                SHREE RADHESHYAM
              </p>
              <div className="mt-3 w-12 h-px bg-[#C49A55]" />
              <p className="mt-4 font-serif text-xl text-[#292019]">Loading presentation…</p>
            </div>
          }
        >
          {displayedRoute.page === 'collections' && (
            <CollectionsPage onNavigateShop={navigateShop} />
          )}

          {displayedRoute.page === 'shop' && (
            <ShopPage
              initialCollectionSlug={displayedRoute.collection}
              onSelectProduct={handleSelectProduct}
              onAddToCart={addToCart}
              onOpenBag={openDrawer}
              onClearCollectionFilter={() => navigateShop()}
            />
          )}

          {displayedRoute.page === 'wishlist' && (
            <WishlistPage
              onSelectProduct={handleSelectProduct}
              onNavigateCollections={navigateCollections}
              onAddToCart={addToCart}
              onOpenBag={openDrawer}
            />
          )}

          {displayedRoute.page === 'track-order' && (
            <OrderTrackingPage
              initialOrderId={displayedRoute.orderId}
              onNavigateAccount={navigateAccount}
            />
          )}

          {displayedRoute.page === 'product' && (
            <ProductDetailPage
              slug={displayedRoute.slug}
              onNavigateHome={navigateHome}
              onNavigateProduct={navigateProduct}
              onAddToCart={addToCart}
              onOpenBag={openDrawer}
              onOpenPolicy={handleOpenPolicy}
            />
          )}

          {displayedRoute.page === 'cart' && (
            <CartPage
              onNavigateHome={navigateHome}
              onNavigateProduct={navigateProduct}
              onNavigateCheckout={navigateCheckout}
            />
          )}

          {displayedRoute.page === 'checkout' && (
            <CheckoutPage
              onNavigateHome={navigateHome}
              onNavigateCart={navigateCart}
              onOrderConfirmed={navigateOrderConfirmation}
            />
          )}

          {displayedRoute.page === 'order-confirmation' && (
            <OrderConfirmationPage
              orderId={displayedRoute.orderId}
              onNavigateHome={navigateHome}
              onNavigateCart={navigateCart}
              onNavigateAccount={navigateAccount}
            />
          )}

          {displayedRoute.page === 'account' && (
            <AccountPage
              onNavigateHome={navigateHome}
              onNavigateOrder={navigateOrderConfirmation}
              onNavigateAdmin={navigateAdmin}
              onNavigateTrackOrder={navigateTrackOrder}
              onNavigateWishlist={navigateWishlist}
            />
          )}

          {displayedRoute.page === 'admin' && (
            <AdminPage
              onNavigateHome={navigateHome}
              onNavigateAccount={navigateAccount}
            />
          )}
        </Suspense>

        {displayedRoute.page === 'not-found' && (
          <section
            aria-labelledby="page-not-found-heading"
            className="w-full bg-[#FBF8F4] py-24 sm:py-32 px-4 sm:px-6 lg:px-10"
          >
            <div className="max-w-xl mx-auto text-center space-y-5">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#A96C20]">
                PAGE NOT FOUND
              </p>
              <h1
                id="page-not-found-heading"
                className="font-serif text-3xl sm:text-4xl font-semibold text-[#292019]"
              >
                We Could Not Locate That Page.
              </h1>
              <p className="text-sm sm:text-base leading-relaxed text-[#78695D]">
                Return to our storefront to explore our handcrafted crystal jewelry collection.
              </p>
              <div className="pt-3 flex justify-center">
                <Button
                  href="/"
                  variant="primary"
                  size="md"
                  onClick={(event) => {
                    event.preventDefault();
                    navigateHome();
                  }}
                >
                  Return to Storefront
                </Button>
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer
        brandName={SITE_CONFIG.brandName}
        brandLogo={{
          src: SITE_CONFIG.brandLogo.mobileSrc,
          alt: SITE_CONFIG.brandLogo.alt,
        }}
        brandDescription={SITE_CONFIG.brandDescription}
        socialLinks={SITE_CONFIG.socialLinks}
        exploreLinks={SITE_CONFIG.exploreLinks}
        accountLinks={SITE_CONFIG.accountLinks}
        supportTopics={SITE_CONFIG.supportTopics}
        newsletter={SITE_CONFIG.newsletter}
        legal={SITE_CONFIG.legal}
        onOpenSupport={handleOpenSupport}
        onNavigateHref={navigateHref}
      />

      <CartDrawer
        onNavigateHome={navigateHome}
        onNavigateProduct={navigateProduct}
        onNavigateCart={navigateCart}
        onNavigateCheckout={navigateCheckout}
      />

      <UtilityDrawer
        drawer={drawer}
        products={FEATURED_PRODUCTS}
        onClose={() => setDrawer(null)}
        onSelectProduct={handleSelectProduct}
        onNavigateHome={navigateHome}
        onNavigateAccount={navigateAccount}
        onNavigateAdmin={navigateAdmin}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <WishlistProvider>
          <CartProvider>
            <AnimationProvider>
              <AppShell />
            </AnimationProvider>
          </CartProvider>
        </WishlistProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
