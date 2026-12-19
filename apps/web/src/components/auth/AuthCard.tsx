"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { safeRedirect } from "@/lib/redirect";
import { isStaff, useAuth } from "@/stores/auth";
import { SigninForm } from "./SigninForm";
import { SignupForm } from "./SignupForm";

type Props = { type: "signin" | "signup"; from?: string };

export function AuthCard({ type, from }: Props) {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const isSignin = type === "signin";

  // Staff go to the panel; everyone else back to where they came from
  useEffect(() => {
    if (!user) return;
    const back = safeRedirect(from);
    router.replace(isStaff(user) ? (back.startsWith("/admin") ? back : "/admin") : back);
  }, [user, from, router]);

  const otherHref = `/auth/${isSignin ? "signup" : "signin"}${from ? `?from=${encodeURIComponent(from)}` : ""}`;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-off-white to-light-blue-tint px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, ease: "easeIn" }}
        className="-mt-24 w-full max-w-md rounded-2xl border border-white/50 bg-pure-white p-6 shadow-2xl sm:p-8 md:mt-0 lg:p-10"
      >
        <div className="mb-6 text-center sm:mb-8">
          <h1 className="font-display text-2xl font-bold text-primary-dark sm:text-3xl lg:text-4xl">
            {isSignin ? "Welcome Back" : "Join Us"}
          </h1>
          <p className="mt-2 text-sm text-medium-gray sm:mt-3 sm:text-base">
            {isSignin ? "Sign in to access your account" : "Create your account to get started"}
          </p>
        </div>

        {isSignin ? <SigninForm /> : <SignupForm />}

        <p className="mt-6 text-center text-sm text-medium-gray sm:mt-8 sm:text-base">
          {isSignin ? "Don't have an account? " : "Already have an account? "}
          <Link
            href={otherHref}
            className="font-medium text-gold-text underline underline-offset-2 transition-colors duration-200 hover:text-primary-dark"
          >
            {isSignin ? "Sign Up" : "Sign In"}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
