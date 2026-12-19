"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { loginSchema } from "@sunrise/shared";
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
      const message = (error as Error).message || "Login failed. Please try again.";
      setError("root", { message });
      toast.error(message);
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
      <p className="-mt-2 text-right text-sm">
        <Link
          href={`/contact?${new URLSearchParams({ subject: "Password reset" })}`}
          className="text-gold-text hover:underline"
        >
          Forgot password?
        </Link>
      </p>

      <Button type="submit" disabled={isSubmitting} className="h-11 w-full text-base">
        {isSubmitting ? "Signing In..." : "Sign In"}
      </Button>
    </form>
  );
}
