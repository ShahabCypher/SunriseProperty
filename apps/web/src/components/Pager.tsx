import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { cn } from "cn";
import type { PropertyList } from "@/services/properties";

type PagerProps = {
  pagination: PropertyList["pagination"];
  onPage: (page: number) => void;
  className?: string;
};

function pageItems(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, 4, "...", total];
  if (current >= total - 2) return [1, "...", total - 3, total - 2, total - 1, total];
  return [1, "...", current - 1, current, current + 1, "...", total];
}

export function Pager({ pagination, onPage, className }: PagerProps) {
  const { currentPage, totalPages, hasPrevPage, hasNextPage } = pagination;
  if (totalPages <= 1) return null;

  const arrow =
    "inline-flex h-10 w-10 shrink-0 sm:h-9 sm:w-9 items-center justify-center rounded-full text-secondary-dark transition-colors hover:bg-main-gold/12 hover:text-primary-dark focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-30";

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "-mx-4 mt-0 flex items-center justify-center gap-0.5 border-t border-gray-200 px-4 pt-6 sm:mx-0 sm:mt-10 sm:gap-1.5 sm:border-t-0 sm:px-0 sm:pt-0",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onPage(currentPage - 1)}
        disabled={!hasPrevPage}
        aria-label="Previous page"
        className={arrow}
      >
        <FiChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      {pageItems(currentPage, totalPages).map((item, idx) =>
        item === "..." ? (
          <span
            key={`gap-${idx}`}
            aria-hidden="true"
            className="inline-flex h-9 w-5 items-center justify-center text-sm text-light-gray select-none"
          >
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPage(item)}
            aria-current={item === currentPage ? "page" : undefined}
            aria-label={`Page ${item}`}
            className={cn(
              "inline-flex h-10 min-w-10 shrink-0 items-center justify-center rounded-full px-2 text-sm tabular-nums transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:h-9 sm:min-w-9",
              item === currentPage
                ? "bg-main-gold font-semibold text-primary-dark"
                : "font-medium text-medium-gray hover:bg-main-gold/12 hover:text-primary-dark",
            )}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onPage(currentPage + 1)}
        disabled={!hasNextPage}
        aria-label="Next page"
        className={arrow}
      >
        <FiChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
