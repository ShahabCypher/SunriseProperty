"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { FiChevronDown, FiLogOut, FiMenu, FiSettings } from "react-icons/fi";
import { motion } from "motion/react";

import { cn } from "cn";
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

const outlineButton =
  "text-xs lg:text-sm text-dark-gold border-2 border-light-gold px-3 lg:px-4 py-2 lg:py-2.5 rounded-full hover:bg-gradient-to-r hover:from-light-gold hover:to-dark-gold hover:text-white transform hover:-translate-y-0.5 transition-all duration-300 ease-in-out";
const goldButton =
  "text-xs lg:text-sm bg-gradient-to-r from-light-gold to-dark-gold text-white px-3 lg:px-4 py-2 lg:py-2.5 rounded-full transform hover:-translate-y-0.5 transition-all duration-300 ease-in-out hover:shadow-lg";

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
        "fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300",
        isScrolled ? "bg-pure-white/95 backdrop-blur-md shadow-lg" : "bg-off-white"
      )}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          {/* Logo */}
          <div className="flex-shrink-0 text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-extrabold font-display bg-gradient-to-r from-light-gold to-dark-gold text-transparent bg-clip-text drop-shadow-[0_0_5px_rgba(0,0,0,0.1)]">
            <Link href="/" className="block">
              <span className="hidden sm:inline">Sunrise Property</span>
              <span className="sm:hidden">Sunrise</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav aria-label="Main" className="hidden md:flex space-x-4 lg:space-x-6 xl:space-x-8">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "text-sm lg:text-base hover:text-light-gold transition-all duration-300 font-medium border-b-2 py-1",
                  isActive(link.href)
                    ? "text-dark-gold border-main-gold"
                    : "text-secondary-dark border-transparent"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop Authentication */}
          <div className="hidden md:flex items-center space-x-3">
            {!initialized ? (
              <div className="w-20 lg:w-24 h-8 lg:h-10 bg-gray-200 animate-pulse rounded-full" />
            ) : isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger className={cn(outlineButton, "flex items-center gap-1 max-w-48")}>
                  <span className="truncate">{user?.name}</span>
                  <FiChevronDown className="w-4 h-4 flex-shrink-0" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuLabel className="font-normal">
                    <p className="font-medium truncate">{user?.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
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
                <Link href={`/auth/signin?from=${from}`} className={outlineButton}>
                  Sign In
                </Link>
                <Link href={`/auth/signup?from=${from}`} className={goldButton}>
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Navigation */}
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Open menu"
            >
              <FiMenu className="w-6 h-6 text-secondary-dark" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-off-white">
              <SheetHeader>
                <SheetTitle className="font-display text-2xl bg-gradient-to-r from-light-gold to-dark-gold text-transparent bg-clip-text">
                  Sunrise Property
                </SheetTitle>
              </SheetHeader>
              <nav aria-label="Mobile" className="px-2 space-y-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMenuOpen(false)}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={cn(
                      "block px-4 py-3 text-base hover:text-light-gold hover:bg-light-section-background transition-all duration-200 rounded-lg",
                      isActive(link.href) ? "text-dark-gold font-semibold" : "text-secondary-dark"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>

              <div className="border-t border-gray-200 mx-4 pt-4 space-y-3">
                {!initialized ? (
                  <div className="w-full h-12 bg-gray-200 animate-pulse rounded-lg" />
                ) : isAuthenticated ? (
                  <>
                    <div className="px-4 py-2 text-secondary-dark font-medium text-center bg-light-section-background rounded-lg truncate">
                      Welcome, {user?.name}
                    </div>
                    {canAccessAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center justify-center text-dark-gold border-2 border-light-gold px-4 py-3 rounded-lg hover:bg-gradient-to-r hover:from-light-gold hover:to-dark-gold hover:text-white transition-all duration-300"
                      >
                        <FiSettings className="w-4 h-4 mr-2" />
                        Admin Panel
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-dark-gold border-2 border-light-gold px-4 py-3 rounded-lg hover:bg-gradient-to-r hover:from-light-gold hover:to-dark-gold hover:text-white transition-all duration-300"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href={`/auth/signin?from=${from}`}
                      onClick={() => setIsMenuOpen(false)}
                      className="block text-center text-dark-gold border-2 border-light-gold px-4 py-3 rounded-lg hover:bg-gradient-to-r hover:from-light-gold hover:to-dark-gold hover:text-white transition-all duration-300"
                    >
                      Sign In
                    </Link>
                    <Link
                      href={`/auth/signup?from=${from}`}
                      onClick={() => setIsMenuOpen(false)}
                      className="block text-center bg-gradient-to-r from-light-gold to-dark-gold text-white px-4 py-3 rounded-lg transition-all duration-300 hover:shadow-lg"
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
