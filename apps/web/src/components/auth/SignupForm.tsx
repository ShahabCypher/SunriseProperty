"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { registerSchema } from "@sunrise/shared";
import { useAuth } from "@/stores/auth";
import { FormField } from "@/components/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormError } from "./FormError";
import { PasswordInput } from "./PasswordInput";

// Same schema the API validates with, so users see problems before submitting
export function SignupForm() {
  const registerUser = useAuth((s) => s.register);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const onSubmit = handleSubmit(async ({ name, email, password }) => {
    try {
      await registerUser(name, email, password);
      toast.success("Welcome aboard!");
    } catch (error) {
      const message = (error as Error).message || "Registration failed. Please try again.";
      setError("root", { message });
      toast.error(message);
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormError message={errors.root?.message} />

      <FormField id="name" label="Full Name" error={errors.name}>
        <Input
          id="name"
          autoComplete="name"
          placeholder="Enter your full name"
          aria-invalid={!!errors.name}
          {...register("name")}
        />
      </FormField>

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

      <FormField
        id="password"
        label="Password"
        error={errors.password}
        description="At least 6 characters with an uppercase letter, a lowercase letter and a number."
      >
        <PasswordInput
          id="password"
          autoComplete="new-password"
          placeholder="Enter your password"
          aria-invalid={!!errors.password}
          {...register("password")}
        />
      </FormField>

      <Button type="submit" disabled={isSubmitting} className="h-11 w-full text-base">
        {isSubmitting ? "Creating Account..." : "Sign Up"}
      </Button>
    </form>
  );
}
