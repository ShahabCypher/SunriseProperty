import type { Metadata } from "next";
import { CONTACT } from "@/lib/site";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What Sunrise Property collects, why, and how to have it removed.",
  alternates: { canonical: "/privacy" },
};

const email = <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>;

// Describes what the site does today; update it when a form, cookie or outside service changes
export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="December 24, 2026"
      intro="We collect only what you give us, use it to answer you and to run your account, and don't sell it."
      sections={[
        {
          title: "What we collect",
          body: (
            <ul>
              <li>
                <strong>When you contact us:</strong> your name, email, message and subject, plus
                your phone number and the kind of property you&apos;re interested in if you add
                them. If you write from a home&apos;s page, we also note which home.
              </li>
              <li>
                <strong>When you create an account:</strong> your name, email and password. The
                password is stored only in scrambled (hashed) form, so we can&apos;t read it. We
                also keep the time you last signed in.
              </li>
              <li>
                <strong>When you view a home:</strong> we add one to its view count. The count
                isn&apos;t linked to you.
              </li>
            </ul>
          ),
        },
        {
          title: "How we use it",
          body: (
            <p>
              To reply to your message, arrange viewings, and sign you in. Our team members who
              handle inquiries can read the messages you send. We don&apos;t show ads or use
              advertising or analytics trackers.
            </p>
          ),
        },
        {
          title: "Cookies and browser storage",
          body: (
            <>
              <p>
                We use cookies only to keep you signed in. If you never sign in, we don&apos;t set
                any.
              </p>
              <p>
                Your browser also remembers whether you prefer the grid or list view and your last
                search, so the page looks the way you left it. That stays on your device.
              </p>
            </>
          ),
        },
        {
          title: "Other companies involved",
          body: (
            <>
              <p>
                Our website, database and property photos are hosted by outside providers, and our
                maps come from OpenStreetMap. When a page loads a photo or map, your browser
                connects to that provider, which can see your IP address.
              </p>
              <p>We don&apos;t sell your details or share them for marketing.</p>
            </>
          ),
        },
        {
          title: "Your choices",
          body: (
            <p>
              Email {email} to see, correct or delete the details we hold about you. We keep them
              until you ask us to delete them or we no longer need them.
            </p>
          ),
        },
      ]}
    />
  );
}
