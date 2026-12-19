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
    <div className="min-h-screen bg-gradient-to-br from-off-white to-light-blue-tint flex items-center justify-center py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, ease: "easeIn" }}
        className="w-full max-w-md bg-pure-white rounded-2xl shadow-2xl border border-white/50 p-6 sm:p-8 lg:p-10 -mt-24 md:mt-0"
      >
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary-dark font-display">
            {isSignin ? "Welcome Back" : "Join Us"}
          </h1>
          <p className="mt-2 sm:mt-3 text-sm sm:text-base text-medium-gray">
            {isSignin ? "Sign in to access your account" : "Create your account to get started"}
          </p>
        </div>

        {isSignin ? <SigninForm /> : <SignupForm />}

        <p className="mt-6 sm:mt-8 text-center text-sm sm:text-base text-medium-gray">
          {isSignin ? "Don't have an account? " : "Already have an account? "}
          <Link
            href={otherHref}
            className="text-main-gold hover:text-dark-gold font-medium transition-colors duration-200 underline underline-offset-2"
          >
            {isSignin ? "Sign Up" : "Sign In"}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
