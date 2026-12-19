import Link from "next/link";
import { getErrorMessage, isNotFound } from "@/lib/errors";
import { Button } from "@/components/ui/button";

// A missing listing and a failed request look different, and only the second offers a retry
export function PropertyNotFound({ error, retry }: { error?: unknown; retry?: () => void }) {
  if (error && !isNotFound(error)) {
    return (
      <div role="alert" className="py-12 text-center">
        <h1 className="mb-2 text-lg font-semibold text-primary-dark">
          Couldn&apos;t load this property
        </h1>
        <p className="mb-4 text-medium-gray">{getErrorMessage(error)}</p>
        <Button onClick={retry}>Try again</Button>
      </div>
    );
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
