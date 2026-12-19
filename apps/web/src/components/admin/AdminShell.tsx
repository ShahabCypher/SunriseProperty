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
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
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
                  "flex items-center px-4 py-3 rounded-lg transition-all duration-200 font-medium",
                  isActive
                    ? "bg-main-gold text-pure-white shadow-md"
                    : "text-medium-gray hover:bg-light-section-background hover:text-primary-dark"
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
      <div className="min-h-screen bg-light-section-background flex items-center justify-center">
        <AdminLoadingState message="Loading admin panel..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-section-background">
      <aside className="hidden lg:block w-64 fixed left-0 top-0 h-full z-30 bg-pure-white border-r border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-primary-dark">Admin Panel</h2>
          <p className="text-sm text-medium-gray mt-1">Property Management</p>
        </div>
        <SidebarNav />
      </aside>

      <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
        <SheetContent side="left" className="w-64 p-0 gap-0 bg-pure-white">
          <SheetHeader className="p-6 border-b border-gray-200">
            <SheetTitle className="text-xl font-bold text-primary-dark">Admin Panel</SheetTitle>
            <SheetDescription>Property Management</SheetDescription>
          </SheetHeader>
          <SidebarNav onNavigate={() => setIsSidebarOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="lg:ml-64 flex flex-col min-h-screen">
        <header className="bg-pure-white border-b border-gray-200 h-16 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20">
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-light-section-background transition-colors"
              aria-label="Open navigation"
            >
              <FiMenu className="h-5 w-5 text-primary-dark" />
            </button>
            <Link href="/" className="text-base sm:text-lg font-semibold text-primary-dark hover:text-dark-gold">
              Property Management
            </Link>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center space-x-2 sm:space-x-3 p-2 rounded-lg hover:bg-light-section-background transition-colors">
              <span className="w-8 h-8 bg-main-gold rounded-full flex items-center justify-center">
                <FiUser className="h-4 w-4 text-pure-white" />
              </span>
              <span className="text-left hidden sm:block">
                <span className="block text-sm font-medium text-primary-dark">{user?.name}</span>
                <span className="block text-xs text-medium-gray capitalize">{user?.role}</span>
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel className="sm:hidden font-normal">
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

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
