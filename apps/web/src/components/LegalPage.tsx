import type { ReactNode } from "react";

type Section = { title: string; body: ReactNode };

export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: Section[];
}) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <h1 className="page-title text-primary-dark">{title}</h1>
      <p className="mt-3 text-sm text-medium-gray">Last updated {updated}</p>
      <p className="mt-6 text-lg leading-relaxed text-secondary-dark">{intro}</p>
      {sections.map(({ title, body }) => (
        <section key={title} className="mt-10">
          <h2 className="font-display text-xl font-semibold text-primary-dark sm:text-2xl">
            {title}
          </h2>
          <div className="mt-3 space-y-3 leading-relaxed text-secondary-dark [&_a]:text-gold-text [&_a]:underline [&_a]:underline-offset-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
            {body}
          </div>
        </section>
      ))}
    </article>
  );
}
