"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { FiExternalLink, FiGrid, FiHome, FiLogOut, FiMail, FiMenu, FiUser } from "react-icons/fi";
import { IsRestoringProvider } from "@tanstack/react-query";
import { cn } from "cn";
import { useNewInquiryCount } from "@/queries/inquiries";
import { isStaff, useAuth } from "@/stores/auth";
import { confirmLeave } from "@/stores/leave-guard";
import { GuardedLink } from "@/components/GuardedLink";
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
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { LeaveDialog } from "./LeaveDialog";

const NAV_ITEMS = [
  { name: "Dashboard", href: "/admin", Icon: FiHome },
  { name: "Properties", href: "/admin/properties", Icon: FiGrid },
  { name: "Inquiries", href: "/admin/inquiries", Icon: FiMail },
];

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const newInquiries = useNewInquiryCount();
  return (
    <nav aria-label="Admin" className="mt-6">
      <ul className="space-y-1 px-4">
        {NAV_ITEMS.map(({ name, href, Icon }) => {
          // Sections stay highlighted on their sub-pages (view, edit, create)
          const isActive = href === "/admin" ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <GuardedLink
                href={href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center rounded-lg px-4 py-3 font-medium transition-colors",
                  isActive
                    ? "bg-main-gold text-primary-dark"
                    : "text-medium-gray hover:bg-light-section-background hover:text-primary-dark",
                )}
              >
                <Icon className="mr-3 h-5 w-5" />
                {name}
                {href === "/admin/inquiries" && newInquiries > 0 && (
                  <span
                    className={cn(
                      "ml-auto rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                      isActive
                        ? "bg-primary-dark text-pure-white"
                        : "bg-main-gold text-primary-dark",
                    )}
                  >
                    {newInquiries}
                    <span className="sr-only"> new</span>
                  </span>
                )}
              </GuardedLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, initialized, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const allowed = isStaff(user);
  // Set while logging out, so the guard below doesn't bounce the user to the sign-in page
  const loggingOut = useRef(false);

  const handleLogout = async () => {
    loggingOut.current = true;
    await logout();
    router.replace("/");
  };

  // The proxy already sent signed-out visitors away; this covers expired sessions and plain users
  useEffect(() => {
    if (!initialized) return;
    if (loggingOut.current) return;
    if (!user) router.replace(`/auth/signin?from=${encodeURIComponent(pathname)}`);
    else if (!allowed) router.replace("/");
  }, [initialized, user, allowed, pathname, router]);

  return (
    // Until the session is confirmed, queries stay idle and each page shows its own skeleton
    <IsRestoringProvider value={!initialized || !allowed}>
      <div className="min-h-screen bg-light-section-background">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-md focus:bg-pure-white focus:px-4 focus:py-2 focus:text-primary-dark focus:shadow-lg"
        >
          Skip to content
        </a>
        <aside className="fixed top-0 left-0 z-30 hidden h-full w-64 border-r border-gray-200 bg-pure-white lg:block">
          <div className="flex h-16 flex-col justify-center border-b border-gray-200 px-6">
            <GuardedLink
              href="/admin"
              className="font-display text-xl leading-normal font-extrabold text-gold-text"
            >
              Sunrise Property
            </GuardedLink>
            <p className="text-xs text-medium-gray">Admin Panel</p>
          </div>
          <SidebarNav />
        </aside>

        <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
          <SheetContent side="left" className="w-64 gap-0 bg-pure-white p-0">
            <SheetHeader className="h-16 justify-center gap-0 border-b border-gray-200 px-6 py-0">
              <SheetTitle className="font-display text-xl leading-normal font-extrabold text-gold-text">
                Sunrise Property
              </SheetTitle>
              <SheetDescription className="text-xs">Admin Panel</SheetDescription>
            </SheetHeader>
            <SidebarNav onNavigate={() => setIsSidebarOpen(false)} />
          </SheetContent>
        </Sheet>

        <div className="flex min-h-screen flex-col lg:ml-64">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-gray-200 bg-pure-white px-4 sm:px-6">
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="rounded-lg p-3 transition-colors hover:bg-light-section-background lg:hidden"
                aria-label="Open navigation"
              >
                <FiMenu className="h-5 w-5 text-primary-dark" />
              </button>
              <span className="text-base font-semibold text-primary-dark sm:text-lg">
                Property Management
              </span>
            </div>

            <div className="flex items-center gap-2">
              <GuardedLink
                href="/"
                className="flex items-center gap-2 rounded-lg p-2 text-sm font-medium text-medium-gray transition-colors hover:bg-light-section-background hover:text-primary-dark"
              >
                <FiExternalLink className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">View site</span>
                <span className="sr-only sm:hidden">View site</span>
              </GuardedLink>
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={user ? undefined : "Account"}
                  className="flex items-center space-x-2 rounded-lg p-2 transition-colors hover:bg-light-section-background sm:space-x-3"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-main-gold">
                    <FiUser className="h-4 w-4 text-primary-dark" />
                  </span>
                  {user ? (
                    <span className="hidden text-left sm:block">
                      <span className="block text-sm font-medium text-primary-dark">
                        {user.name}
                      </span>
                      <span className="block text-xs text-medium-gray capitalize">{user.role}</span>
                    </span>
                  ) : (
                    <Skeleton className="hidden h-8 w-20 sm:block" />
                  )}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel className="font-normal sm:hidden">
                    <p className="font-medium">{user?.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="sm:hidden" />
                  <DropdownMenuItem onSelect={() => confirmLeave(handleLogout)}>
                    <FiLogOut /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <main id="main" tabIndex={-1} className="flex-1 overflow-x-clip p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
        <LeaveDialog />
      </div>
    </IsRestoringProvider>
  );
}
