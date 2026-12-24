import Link from "next/link";
import { isNotFound } from "@/lib/errors";
import { LoadError } from "./LoadError";

// A missing listing and a failed request look different, and only the second offers a retry
export function PropertyNotFound({ error, retry }: { error?: unknown; retry?: () => void }) {
  if (error && !isNotFound(error)) {
    return <LoadError title="Couldn't load this property" error={error} retry={retry} />;
  }
  return (
    <div className="py-12 text-center">
      <h1 className="mb-2 text-lg font-semibold text-primary-dark">Property Not Found</h1>
      <Link href="/admin/properties" className="text-gold-text hover:text-primary-dark">
        Back to Properties
      </Link>
    </div>
  );
}
