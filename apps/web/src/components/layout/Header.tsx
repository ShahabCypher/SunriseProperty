"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { FiChevronDown, FiLogOut, FiMenu, FiSettings } from "react-icons/fi";
import { motion } from "motion/react";

import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { isStaff, useAuth } from "@/stores/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/properties", label: "Properties" },
  { href: "/locations", label: "Locations" },
  { href: "/contact", label: "Contact" },
];

const mobileButton = (variant: "gold" | "default") =>
  cn(buttonVariants({ variant, size: "xl" }), "w-full");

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
  const pathname = usePathname();
  // Lets the sign-in page send the user back here afterwards
  const from = encodeURIComponent(pathname + (search ? `?${search}` : ""));
  const canAccessAdmin = isStaff(user);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    setIsMenuOpen(false);
    await logout();
  };

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <motion.header
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeIn" }}
      className={cn(
        "fixed top-0 right-0 left-0 z-50 w-full transition-all duration-300",
        isScrolled ? "bg-pure-white/95 shadow-lg backdrop-blur-md" : "bg-off-white",
      )}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between sm:h-20">
          {/* Logo */}
          <div className="flex-shrink-0 bg-gradient-to-r from-dark-gold to-gold-text bg-clip-text font-display text-xl font-extrabold text-transparent drop-shadow-[0_0_5px_rgba(0,0,0,0.1)] sm:text-2xl lg:text-3xl xl:text-4xl">
            <Link href="/" className="block">
              <span className="hidden sm:inline">Sunrise Property</span>
              <span className="sm:hidden">Sunrise</span>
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
                  "border-b-2 py-1 text-sm font-medium transition-all duration-300 hover:text-primary-dark lg:text-base",
                  isActive(link.href)
                    ? "border-main-gold text-gold-text"
                    : "border-transparent text-secondary-dark",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop Authentication */}
          <div className="hidden items-center space-x-3 md:flex">
            {!initialized ? (
              <div className="h-9 w-24 animate-pulse rounded-md bg-gray-200" />
            ) : isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  className={cn(buttonVariants({ variant: "gold" }), "max-w-48")}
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
                  className={buttonVariants({ variant: "gold" })}
                >
                  Sign In
                </Link>
                <Link href={`/auth/signup?from=${from}`} className={buttonVariants()}>
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Navigation */}
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger
              className="rounded-lg p-2 transition-colors hover:bg-gray-100 md:hidden"
              aria-label="Open menu"
            >
              <FiMenu className="h-6 w-6 text-secondary-dark" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-off-white">
              <SheetHeader>
                <SheetTitle className="bg-gradient-to-r from-dark-gold to-gold-text bg-clip-text font-display text-2xl text-transparent">
                  Sunrise Property
                </SheetTitle>
              </SheetHeader>
              <nav aria-label="Mobile" className="space-y-1 px-2">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMenuOpen(false)}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={cn(
                      "block rounded-lg px-4 py-3 text-base transition-all duration-200 hover:bg-light-section-background hover:text-primary-dark",
                      isActive(link.href) ? "font-semibold text-gold-text" : "text-secondary-dark",
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>

              <div className="mx-4 space-y-3 border-t border-gray-200 pt-4">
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
                      Sign In
                    </Link>
                    <Link
                      href={`/auth/signup?from=${from}`}
                      onClick={() => setIsMenuOpen(false)}
                      className={mobileButton("default")}
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </motion.header>
  );
}
