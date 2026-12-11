'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSupabaseAuth } from '@/lib/supabase/provider';
import { useStore } from '@/lib/store';
import { useC } from '@/lib/content-context';
import { t } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  ShoppingCart,
  Menu,
  Globe,
  User,
  LogOut,
  ShoppingBag,
  Truck,
  Heart,
} from 'lucide-react';

const navLinks = ['home', 'shop', 'about', 'contact'] as const;
type NavLink = (typeof navLinks)[number];

// Maps each nav item to the element id on the home page it should scroll to.
const sectionFor: Record<NavLink, string> = {
  home: 'home',
  shop: 'shop',
  about: 'about',
  contact: 'contact',
};
const sectionForKeys = new Set(Object.values(sectionFor));

const accountLinks = [
  { key: 'myAccount', path: '', icon: User },
  { key: 'myOrders', path: 'orders', icon: ShoppingBag },
  { key: 'trackCargo', path: 'track', icon: Truck },
  { key: 'wishlist', path: 'wishlist', icon: Heart },
] as const;

export function Header() {
  const { locale, setLocale, cart, setCartOpen, setActiveSection, pendingScroll, setPendingScroll } =
    useStore();
  const { user, signOut } = useSupabaseAuth();
  const pathname = usePathname();
  const router = useRouter();

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const loggedIn = !!user;
  const homeLabel = useC(locale, 'navigation.header.home', 'nav.home');
  const shopLabel = useC(locale, 'navigation.header.shop', 'nav.shop');
  const aboutLabel = useC(locale, 'navigation.header.about', 'nav.about');
  const contactLabel = useC(locale, 'navigation.header.contact', 'nav.contact');
  const accountLabel = useC(locale, 'navigation.header.account', 'header.myAccount');
  const ordersLabel = useC(locale, 'navigation.header.orders', 'header.myOrders');
  const trackLabel = useC(locale, 'navigation.header.track', 'header.trackCargo');
  const wishlistLabel = useC(locale, 'navigation.header.wishlist', 'header.wishlist');
  const logoutLabel = useC(locale, 'navigation.header.logout', 'header.logout');
  const loginLabel = useC(locale, 'navigation.header.login', 'header.login');
  const registerLabel = useC(locale, 'navigation.header.register', 'header.register');
  const navLabels: Record<NavLink, string> = {
    home: homeLabel,
    shop: shopLabel,
    about: aboutLabel,
    contact: contactLabel,
  };
  const accountLabels: Record<string, string> = {
    myAccount: accountLabel,
    myOrders: ordersLabel,
    trackCargo: trackLabel,
    wishlist: wishlistLabel,
  };
  const onAuthPage = pathname.includes('/account/login') || pathname.includes('/account/register');
  const userName = user?.name?.split(' ')?.[0] ?? '';

  // next/navigation returns the locale-prefixed path, e.g. "/en" or "/en/faq".
  const homePath = `/${locale}`;
  const isHome =
    pathname === '/' ||
    pathname === homePath ||
    pathname === `${homePath}/`;

  // Keep the store locale in sync with the URL (e.g. direct /tr visits).
  useEffect(() => {
    const match = window.location.pathname.match(/^\/(en|tr)(?=\/|$)/);
    if (match && match[1] !== locale) {
      setLocale(match[1] as typeof locale);
    }
  }, [pathname, locale, setLocale]);

  // After navigating to the home page (from a sub-page via the header nav),
  // scroll to the pending section and keep re-aiming until it is stably
  // positioned just below the sticky header. Layout above the target shifts
  // after lazy images load, so a single scroll is not enough. The target lives
  // in the store (which survives the Header remount), and is cleared once done.
  useEffect(() => {
    if (!isHome || !pendingScroll) return;
    const section = pendingScroll;
    if (!sectionForKeys.has(section)) {
      setPendingScroll(null);
      return;
    }

    // "home" means the top of the document. The hero starts below the sticky
    // header, so asking for the hero to sit 80px down would calculate a
    // negative offset and keep resetting the page to the top.
    if (section === 'home') {
      window.scrollTo({ top: 0, behavior: 'auto' });
      setActiveSection('home');
      setPendingScroll(null);
      return;
    }

    const HEADER_OFFSET = 80;
    let cancelled = false;
    let attempts = 0;

    const tick = () => {
      if (cancelled) return;
      const el = document.getElementById(section);
      if (el) {
        let stable = 0;
        const step = () => {
          if (cancelled) return;
          const top = el.getBoundingClientRect().top;
          if (Math.abs(top - HEADER_OFFSET) <= 4) {
            stable++;
            if (stable >= 3) {
              setActiveSection(section);
              setPendingScroll(null);
              return;
            }
          } else {
            stable = 0;
          }
          window.scrollTo({ top: window.scrollY + (top - HEADER_OFFSET), behavior: 'auto' });
          window.setTimeout(step, 150);
        };
        step();
      } else if (attempts++ < 80) {
        window.setTimeout(tick, 150);
      }
    };
    tick();

    return () => {
      cancelled = true;
    };
  }, [isHome, pendingScroll, setActiveSection, setPendingScroll]);

  const scrollToSection = (section: string) => {
    setActiveSection(section);
    if (section === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Single entry point for every nav item. On the home page this scrolls to
  // the section; on any other page it navigates home and then scrolls there,
  // so the buttons always do something instead of silently doing nothing.
  const handleNav = (link: NavLink) => {
    const section = sectionFor[link];
    if (isHome) {
      scrollToSection(section);
      return;
    }
    setPendingScroll(section);
    router.push(`/${locale}`);
  };

  const loginHref = `/${locale}/account/login`;
  const registerHref = `/${locale}/account/register`;

  const changeLocale = (next: 'en' | 'tr') => {
    if (next === locale) return;
    setLocale(next);
    // Keep the user on the same page, just in the other language.
    const path = pathname.replace(/^\/(en|tr)(?=\/|$)/, '') || '';
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const target = `/${next}${path}${search}`;
    if (window.location.pathname !== `/${next}${path}`) {
      router.push(target);
      router.refresh();
    }
  };

  const accountPath = (path: string) => `/${locale}/account` + (path ? `/${path}` : '');

  const accountMenu = (compact: boolean) => (
    <>
      {accountLinks.map((item) => (
        <DropdownMenuItem key={item.key} asChild>
          <Link href={accountPath(item.path)} className="flex items-center gap-2">
            <item.icon className="h-4 w-4" />
            {accountLabels[item.key]}
          </Link>
        </DropdownMenuItem>
      ))}
      <DropdownMenuSeparator />
      <DropdownMenuItem
        onClick={async () => { await signOut(); window.location.href = homePath; }}
        className="flex items-center gap-2 text-destructive focus:text-destructive"
      >
        <LogOut className="h-4 w-4" />
        {logoutLabel}
      </DropdownMenuItem>
    </>
  );

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Mobile menu */}
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden min-w-[44px] min-h-[44px]"
              aria-label="Menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <SheetHeader>
              <SheetTitle className="font-playfair text-lg">
                coopperia.art
              </SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-4 pt-4">
              {navLinks.map((link) => (
                <Button
                  key={link}
                  variant="ghost"
                  className="justify-start min-h-[44px] font-medium"
                  onClick={() => {
                    handleNav(link);
                  }}
                >
                  {navLabels[link]}
                </Button>
              ))}

              <div className="my-2 h-px bg-border" />

              {loggedIn ? (
                <div className="flex flex-col gap-1">
                  {accountLinks.map((item) => (
                    <Button
                      key={item.key}
                      variant="ghost"
                      className="justify-start min-h-[44px] font-medium"
                      onClick={() => router.push(accountPath(item.path))}
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {accountLabels[item.key]}
                    </Button>
                  ))}
                  <Button
                    variant="ghost"
                    className="justify-start min-h-[44px] font-medium text-destructive"
                    onClick={async () => { await signOut(); window.location.href = homePath; }}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    {logoutLabel}
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  <Button
                    variant="ghost"
                    className="justify-start min-h-[44px] font-medium"
                    onClick={() => router.push(loginHref)}
                  >
                    <User className="mr-2 h-4 w-4" />
                    {loginLabel}
                  </Button>
                  <Button
                    className="justify-start min-h-[44px] bg-primary text-primary-foreground hover:bg-primary/90 font-medium"
                    onClick={() => router.push(registerHref)}
                  >
                    {registerLabel}
                  </Button>
                </div>
              )}
            </nav>
          </SheetContent>
        </Sheet>

        {/* Logo */}
        <button
          onClick={() => handleNav('home')}
          className="font-playfair text-xl sm:text-2xl font-bold tracking-tight text-foreground hover:text-primary transition-colors"
        >
          coopperia<span className="text-primary">.art</span>
        </button>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Button
              key={link}
              variant="ghost"
              size="sm"
              className="min-h-[44px] font-medium"
              onClick={() => handleNav(link)}
            >
              {navLabels[link]}
            </Button>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-1">
          {/* Language switcher */}
          <div className="flex items-center gap-0.5 rounded-full border border-border bg-secondary p-0.5">
            <button
              onClick={() => changeLocale('en')}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium transition-all min-h-[36px] ${
                locale === 'en'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              aria-label="English"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>EN</span>
            </button>
            <button
              onClick={() => changeLocale('tr')}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium transition-all min-h-[36px] ${
                locale === 'tr'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              aria-label="Turkish"
            >
              <span>TR</span>
            </button>
          </div>

          {/* Desktop auth: login/signup when logged out, account dropdown when logged in */}
          <div className="hidden md:flex items-center gap-1">
            {!onAuthPage &&
              (loggedIn ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full min-w-[44px] min-h-[44px]" aria-label="Account menu">
                      <Avatar>
                        <AvatarFallback>{userName.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuLabel className="truncate">{user?.email ?? ''}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {accountMenu(false)}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  <Button variant="ghost" className="min-h-[44px] font-medium" onClick={() => router.push(loginHref)}>
                    {loginLabel}
                  </Button>
                  <Button
                    className="min-h-[44px] bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
                    onClick={() => router.push(registerHref)}
                  >
                    {registerLabel}
                  </Button>
                </>
              ))}
          </div>

          {/* Mobile user icon (opens account / login menu) */}
          <div className="flex md:hidden items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative min-w-[44px] min-h-[44px]" aria-label={loggedIn ? 'Account menu' : 'Login'}>
                  {loggedIn ? (
                    <Avatar>
                      <AvatarFallback>{userName.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
                    </Avatar>
                  ) : (
                    <User className="h-5 w-5" />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                {loggedIn ? (
                  <>
                    <DropdownMenuLabel className="truncate">{user?.email ?? ''}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {accountMenu(false)}
                  </>
                ) : !onAuthPage ? (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href={loginHref} className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        {loginLabel}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href={registerHref} className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        {registerLabel}
                      </Link>
                    </DropdownMenuItem>
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Cart button */}
          <Button
            variant="ghost"
            size="icon"
            className="relative min-w-[44px] min-h-[44px]"
            onClick={() => setCartOpen(true)}
            aria-label={t(locale, 'nav.cart')}
          >
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <Badge className="absolute -top-1 -right-1 h-5 w-5 items-center justify-center rounded-full p-0 text-[10px] font-bold">
                {totalItems}
              </Badge>
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
