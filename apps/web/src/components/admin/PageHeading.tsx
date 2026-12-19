import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";

export function PageHeading({ title, subtitle, children }: { title: string; subtitle: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-4 min-w-0">
        <Link
          href="/admin/properties"
          aria-label="Back to properties"
          className="p-2 text-medium-gray hover:text-primary-dark hover:bg-light-section-background rounded-lg transition-colors"
        >
          <FiArrowLeft className="w-5 h-5" />
        </Link>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-primary-dark truncate">{title}</h1>
          <p className="text-medium-gray mt-1">{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
