import type { Metadata } from "next";

// The page itself is a client component, which can't set its own title
export const metadata: Metadata = { title: "Properties" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
