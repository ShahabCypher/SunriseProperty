"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FiGrid, FiHome, FiLogOut, FiMail, FiMenu, FiPlus, FiUser } from "react-icons/fi";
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { AdminLoadingState } from "./AdminLoadingState";

const NAV_ITEMS = [
  { name: "Dashboard", href: "/admin", Icon: FiHome },
  { name: "Properties", href: "/admin/properties", Icon: FiGrid },
  { name: "Add Property", href: "/admin/properties/create", Icon: FiPlus },
  { name: "Inquiries", href: "/admin/inquiries", Icon: FiMail },
];

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="mt-6">
      <ul className="space-y-1 px-4">
        {NAV_ITEMS.map(({ name, href, Icon }) => {
          const isActive = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center rounded-lg px-4 py-3 font-medium transition-all duration-200",
                  isActive
                    ? "bg-main-gold text-primary-dark shadow-md"
                    : "text-medium-gray hover:bg-light-section-background hover:text-primary-dark",
                )}
              >
                <Icon className="mr-3 h-5 w-5" />
                {name}
              </Link>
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

  // The proxy already sent signed-out visitors away; this covers expired sessions and plain users
  useEffect(() => {
    if (!initialized) return;
    if (!user) router.replace(`/auth/signin?from=${encodeURIComponent(pathname)}`);
    else if (!allowed) router.replace("/");
  }, [initialized, user, allowed, pathname, router]);

  if (!initialized || !allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-light-section-background">
        <AdminLoadingState message="Loading admin panel..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-section-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-md focus:bg-pure-white focus:px-4 focus:py-2 focus:text-primary-dark focus:shadow-lg"
      >
        Skip to content
      </a>
      <aside className="fixed top-0 left-0 z-30 hidden h-full w-64 border-r border-gray-200 bg-pure-white lg:block">
        <div className="border-b border-gray-200 p-6">
          <h2 className="text-xl font-bold text-primary-dark">Admin Panel</h2>
          <p className="mt-1 text-sm text-medium-gray">Property Management</p>
        </div>
        <SidebarNav />
      </aside>

      <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
        <SheetContent side="left" className="w-64 gap-0 bg-pure-white p-0">
          <SheetHeader className="border-b border-gray-200 p-6">
            <SheetTitle className="text-xl font-bold text-primary-dark">Admin Panel</SheetTitle>
            <SheetDescription>Property Management</SheetDescription>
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
              className="rounded-lg p-2 transition-colors hover:bg-light-section-background lg:hidden"
              aria-label="Open navigation"
            >
              <FiMenu className="h-5 w-5 text-primary-dark" />
            </button>
            <Link
              href="/"
              className="text-base font-semibold text-primary-dark hover:underline sm:text-lg"
            >
              Property Management
            </Link>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center space-x-2 rounded-lg p-2 transition-colors hover:bg-light-section-background sm:space-x-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-main-gold">
                <FiUser className="h-4 w-4 text-primary-dark" />
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-sm font-medium text-primary-dark">{user?.name}</span>
                <span className="block text-xs text-medium-gray capitalize">{user?.role}</span>
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel className="font-normal sm:hidden">
                <p className="font-medium">{user?.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="sm:hidden" />
              <DropdownMenuItem onSelect={() => logout()}>
                <FiLogOut /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main id="main" tabIndex={-1} className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
