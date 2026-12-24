"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { XIcon } from "lucide-react";
import { FiChevronDown, FiLogIn, FiLogOut, FiMenu, FiSettings, FiUserPlus } from "react-icons/fi";

import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { NAV_LINKS } from "@/lib/site";
import { isStaff, useAuth } from "@/stores/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const mobileButton = (variant: "gold" | "default") =>
  cn(buttonVariants({ variant, size: "xl" }), "w-full");

const transparentShadow =
  "[filter:drop-shadow(0_1px_2px_rgb(0_0_0/0.95))_drop-shadow(0_2px_6px_rgb(0_0_0/0.75))]";

// Static pages render the header without the query string; the client fills it in
export function Header() {
  return (
    <Suspense fallback={<HeaderView search="" />}>
      <HeaderWithSearch />
    </Suspense>
  );
}

function HeaderWithSearch() {
  return <HeaderView search={useSearchParams().toString()} />;
}

function HeaderView({ search }: { search: string }) {
  const { isAuthenticated, user, logout, initialized } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOverHero, setIsOverHero] = useState(true);
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname();
  // Lets the sign-in page send the user back here afterwards
  const from = encodeURIComponent(pathname + (search ? `?${search}` : ""));
  const canAccessAdmin = isStaff(user);
  const transparent = pathname === "/" && isOverHero;

  useEffect(() => {
    let hero: HTMLElement | null = null;
    const update = () => {
      setIsScrolled(window.scrollY > 10);
      if (pathname !== "/") return;
      hero = document.getElementById("hero");
      const headerHeight = headerRef.current?.offsetHeight ?? 80;
      setIsOverHero(hero ? hero.getBoundingClientRect().bottom > headerHeight : false);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    // Home streams in after loading.tsx, so #hero may mount after this effect first runs
    const observer =
      pathname === "/"
        ? new MutationObserver(() => {
            if (document.getElementById("hero") !== hero) update();
          })
        : null;
    observer?.observe(document.getElementById("main") ?? document.body, {
      childList: true,
      subtree: true,
    });
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  const handleLogout = async () => {
    setIsMenuOpen(false);
    await logout();
  };

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      ref={headerRef}
      className={cn(
        "fixed top-0 right-0 left-0 z-50 w-full transition-all duration-300",
        transparent
          ? "bg-transparent"
          : isScrolled
            ? "bg-pure-white/95 shadow-lg backdrop-blur-md"
            : "bg-off-white",
      )}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between sm:h-20">
          {/* Logo */}
          <div className="flex-shrink-0 md:flex-1">
            <Link
              href="/"
              className={cn(
                "inline-block bg-gradient-to-r bg-clip-text font-display text-xl leading-normal font-extrabold text-transparent sm:text-2xl lg:text-3xl xl:text-4xl",
                transparent
                  ? cn("from-main-gold to-light-gold", transparentShadow)
                  : "from-dark-gold to-gold-text drop-shadow-[0_0_5px_rgba(0,0,0,0.1)]",
              )}
            >
              Sunrise Property
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav aria-label="Main" className="hidden space-x-4 md:flex lg:space-x-6 xl:space-x-8">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "border-b-2 py-1 text-sm font-medium transition-all duration-300 lg:text-base",
                  transparent
                    ? cn(
                        transparentShadow,
                        isActive(link.href)
                          ? "border-main-gold text-main-gold"
                          : "border-transparent text-pure-white/95 hover:text-pure-white",
                      )
                    : cn(
                        "hover:text-primary-dark",
                        isActive(link.href)
                          ? "border-main-gold text-gold-text"
                          : "border-transparent text-secondary-dark",
                      ),
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop Authentication */}
          <div className="hidden items-center justify-end space-x-3 md:flex md:flex-1">
            {!initialized ? (
              <div
                className={cn(
                  "h-9 w-24 animate-pulse rounded-md",
                  transparent ? "bg-white/25" : "bg-gray-200",
                )}
              />
            ) : isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  className={cn(
                    buttonVariants({ variant: "gold" }),
                    "max-w-48",
                    transparent &&
                      "text-pure-white shadow-[0_2px_6px_rgb(0_0_0/0.6)] text-shadow-[0_1px_2px_rgb(0_0_0/0.95)] hover:text-shadow-none",
                  )}
                >
                  <span className="truncate">{user?.name}</span>
                  <FiChevronDown className="h-4 w-4 flex-shrink-0" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuLabel className="font-normal">
                    <p className="truncate font-medium">{user?.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {canAccessAdmin && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin">
                        <FiSettings /> Admin Panel
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onSelect={handleLogout}>
                    <FiLogOut /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center space-x-2 lg:space-x-3">
                <Link
                  href={`/auth/signin?from=${from}`}
                  className={cn(
                    buttonVariants({ variant: "gold" }),
                    transparent &&
                      "text-pure-white shadow-[0_2px_6px_rgb(0_0_0/0.6)] text-shadow-[0_1px_2px_rgb(0_0_0/0.95)] hover:text-shadow-none",
                  )}
                >
                  Sign In
                </Link>
                <Link
                  href={`/auth/signup?from=${from}`}
                  className={cn(
                    buttonVariants(),
                    transparent && "shadow-[0_2px_6px_rgb(0_0_0/0.6)]",
                  )}
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Navigation */}
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger
              className={cn(
                "rounded-lg p-2 transition-colors md:hidden",
                transparent ? "hover:bg-white/15" : "hover:bg-gray-100",
              )}
              aria-label="Open menu"
            >
              <FiMenu
                className={cn(
                  "h-6 w-6",
                  transparent ? cn("text-pure-white", transparentShadow) : "text-secondary-dark",
                )}
              />
            </SheetTrigger>
            <SheetContent side="right" showCloseButton={false} className="w-72 bg-off-white">
              <SheetHeader className="flex-row items-center justify-between">
                <SheetTitle className="bg-gradient-to-r from-dark-gold to-gold-text bg-clip-text font-display text-2xl text-transparent">
                  Sunrise Property
                </SheetTitle>
                {/* Optical alignment with Playfair Display's low baseline */}
                <SheetClose className="translate-y-[3px] rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none">
                  <XIcon className="size-5" />
                  <span className="sr-only">Close</span>
                </SheetClose>
              </SheetHeader>
              <nav aria-label="Mobile" className="space-y-1 px-2">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMenuOpen(false)}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-4 py-3 text-base transition-all duration-200 hover:bg-light-section-background hover:text-primary-dark",
                      isActive(link.href) ? "font-semibold text-gold-text" : "text-secondary-dark",
                    )}
                  >
                    <link.icon className="h-5 w-5 shrink-0" aria-hidden />
                    {link.label}
                  </Link>
                ))}
              </nav>

              <div className="mx-4 mt-auto space-y-3 border-t border-gray-200 pt-4 pb-6">
                {!initialized ? (
                  <div className="h-12 w-full animate-pulse rounded-lg bg-gray-200" />
                ) : isAuthenticated ? (
                  <>
                    <div className="truncate rounded-lg bg-light-section-background px-4 py-2 text-center font-medium text-secondary-dark">
                      Welcome, {user?.name}
                    </div>
                    {canAccessAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setIsMenuOpen(false)}
                        className={mobileButton("gold")}
                      >
                        <FiSettings />
                        Admin Panel
                      </Link>
                    )}
                    <button type="button" onClick={handleLogout} className={mobileButton("gold")}>
                      <FiLogOut />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href={`/auth/signin?from=${from}`}
                      onClick={() => setIsMenuOpen(false)}
                      className={mobileButton("gold")}
                    >
                      <FiLogIn />
                      Sign In
                    </Link>
                    <Link
                      href={`/auth/signup?from=${from}`}
                      onClick={() => setIsMenuOpen(false)}
                      className={mobileButton("default")}
                    >
                      <FiUserPlus />
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
