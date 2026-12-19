import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/AuthCard";

type Props = {
  params: Promise<{ type: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const isAuthType = (type: string) => type === "signin" || type === "signup";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type } = await params;
  return { title: type === "signup" ? "Sign Up" : "Sign In", robots: { index: false } };
}

export default async function AuthPage({ params, searchParams }: Props) {
  const { type } = await params;
  if (!isAuthType(type)) redirect("/");
  const { from } = await searchParams;

  return (
    <AuthCard
      type={type as "signin" | "signup"}
      from={typeof from === "string" ? from : undefined}
    />
  );
}
