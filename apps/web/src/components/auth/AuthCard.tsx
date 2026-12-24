"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { safeRedirect } from "@/lib/redirect";
import { isStaff, useAuth } from "@/stores/auth";
import { Skeleton } from "@/components/ui/skeleton";
import { SigninForm } from "./SigninForm";
import { SignupForm } from "./SignupForm";

type Props = { type: "signin" | "signup"; from?: string };

export function AuthCard({ type, from }: Props) {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const initialized = useAuth((s) => s.initialized);
  const isSignin = type === "signin";

  // Everyone goes back to where they came from; staff who came straight here land in the panel
  useEffect(() => {
    if (!user) return;
    router.replace(safeRedirect(from, isStaff(user) ? "/admin" : "/"));
  }, [user, from, router]);

  const otherHref = `/auth/${isSignin ? "signup" : "signin"}${from ? `?from=${encodeURIComponent(from)}` : ""}`;

  return (
    <div className="flex min-h-[calc(100svh-5rem)] items-center justify-center bg-gradient-to-br from-off-white to-light-blue-tint px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="w-full max-w-md animate-fade-in rounded-2xl border border-white/50 bg-pure-white p-6 shadow-2xl sm:p-8 lg:p-10">
        <div className="mb-6 text-center sm:mb-8">
          <h1 className="font-display text-2xl font-bold text-primary-dark sm:text-3xl lg:text-4xl">
            {isSignin ? "Welcome Back" : "Join Us"}
          </h1>
          <p className="mt-2 text-sm text-medium-gray sm:mt-3 sm:text-base">
            {isSignin ? "Sign in to access your account" : "Create your account to get started"}
          </p>
        </div>

        {/* Signed-in visitors are on their way out; don't flash a form at them */}
        {!initialized || user ? (
          <div className="space-y-4" aria-busy="true">
            <span role="status" className="sr-only">
              Loading
            </span>
            {Array.from({ length: isSignin ? 2 : 3 }, (_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-9" />
              </div>
            ))}
            <Skeleton className="h-11" />
          </div>
        ) : isSignin ? (
          <SigninForm />
        ) : (
          <SignupForm />
        )}

        <p className="mt-6 text-center text-sm text-medium-gray sm:mt-8 sm:text-base">
          {isSignin ? "Don't have an account? " : "Already have an account? "}
          <Link
            href={otherHref}
            className="font-medium text-gold-text underline underline-offset-2 transition-colors duration-200 hover:text-primary-dark"
          >
            {isSignin ? "Sign Up" : "Sign In"}
          </Link>
        </p>
      </div>
    </div>
  );
}
