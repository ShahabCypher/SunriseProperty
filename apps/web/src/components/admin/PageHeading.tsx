import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";

export function PageHeading({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-4">
        <Link
          href="/admin/properties"
          aria-label="Back to properties"
          className="rounded-lg p-2 text-medium-gray transition-colors hover:bg-light-section-background hover:text-primary-dark"
        >
          <FiArrowLeft className="h-5 w-5" />
        </Link>
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold text-primary-dark">{title}</h1>
          <p className="mt-1 text-medium-gray">{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
