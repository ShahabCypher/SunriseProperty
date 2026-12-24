"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { loginSchema } from "@sunrise/shared";
import { CONTACT } from "@/lib/site";
import { useAuth } from "@/stores/auth";
import { FormField } from "@/components/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormError } from "./FormError";
import { PasswordInput } from "./PasswordInput";

// AuthCard redirects once the user is authenticated
export function SigninForm() {
  const login = useAuth((s) => s.login);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}`);
    } catch (error) {
      setError("root", {
        message: (error as Error).message || "Login failed. Please try again.",
      });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormError message={errors.root?.message} />

      <FormField id="email" label="Email" error={errors.email}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
      </FormField>

      <FormField id="password" label="Password" error={errors.password}>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          aria-invalid={!!errors.password}
          {...register("password")}
        />
      </FormField>
      <details className="-mt-1 text-sm">
        <summary className="ml-auto w-fit cursor-pointer list-none rounded-sm py-1 text-gold-text hover:underline [&::-webkit-details-marker]:hidden">
          Forgot password?
        </summary>
        <p className="mt-2 rounded-lg bg-light-section-background p-3 text-medium-gray">
          Email{" "}
          <a
            href={`mailto:${CONTACT.email}?subject=${encodeURIComponent("Password reset")}`}
            className="font-medium text-gold-text hover:underline"
          >
            {CONTACT.email}
          </a>{" "}
          from the address on your account and we&apos;ll help you get back in.
        </p>
      </details>

      <Button type="submit" disabled={isSubmitting} size="xl" className="w-full">
        {isSubmitting ? "Signing In..." : "Sign In"}
      </Button>
    </form>
  );
}
