import { BackLink } from "@/components/BackLink";

export function PageHeading({
  title,
  subtitle,
  children,
}: {
  title: React.ReactNode;
  subtitle: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        <BackLink
          href="/admin/properties"
          storageKey="admin-properties-list"
          label="Back to properties"
          iconOnly
          className="rounded-lg p-2 text-medium-gray transition-colors hover:bg-light-section-background hover:text-primary-dark"
        />
        <div className="min-w-0">
          <h1 className="text-2xl font-bold break-words text-primary-dark">{title}</h1>
          <p className="mt-1 break-words text-medium-gray">{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
