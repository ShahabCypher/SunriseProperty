import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT } from "@/lib/site";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The rules for using the Sunrise Property website.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      updated="December 24, 2026"
      intro="By using this website you agree to these terms."
      sections={[
        {
          title: "Property information",
          body: (
            <>
              <p>
                Listings are for general information. Prices, sizes, completion dates and
                availability can change, and a home may be sold or withdrawn before this site is
                updated.
              </p>
              <p>
                A listing is not an offer or a contract. Check anything important to you, including
                measurements and legal status, before you commit to a purchase or rental.
              </p>
            </>
          ),
        },
        {
          title: "Not financial advice",
          body: (
            <p>
              Market figures and descriptions of locations are general information, not investment,
              tax or legal advice. Property values can go down as well as up.
            </p>
          ),
        },
        {
          title: "Your account",
          body: (
            <p>
              Give accurate details, keep your password to yourself, and tell us if you think
              someone else has used your account. We may close accounts that are misused.
            </p>
          ),
        },
        {
          title: "Using the site",
          body: (
            <p>
              Please don&apos;t send false inquiries, try to break into or overload the site, or
              copy listings and photos for commercial use without permission.
            </p>
          ),
        },
        {
          title: "Privacy and contact",
          body: (
            <p>
              Our <Link href="/privacy">Privacy Policy</Link> explains how we handle your details.
              Questions about these terms? Email{" "}
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
            </p>
          ),
        },
      ]}
    />
  );
}
