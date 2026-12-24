import { getErrorMessage } from "@/lib/errors";
import { Button } from "@/components/ui/button";

// Shown instead of the content, so a failed request never looks like an empty list
export function LoadError({
  title,
  error,
  retry,
}: {
  title: string;
  error: unknown;
  retry?: () => void;
}) {
  return (
    <div role="alert" className="surface px-4 py-12 text-center">
      <h2 className="mb-2 text-lg font-semibold text-primary-dark">{title}</h2>
      <p className="mb-4 text-medium-gray">{getErrorMessage(error)}</p>
      <Button onClick={retry}>Try again</Button>
    </div>
  );
}
