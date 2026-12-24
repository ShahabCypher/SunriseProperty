import type { ReactNode } from "react";
import { FiGrid, FiList, FiSearch, FiSliders, FiX } from "react-icons/fi";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";

// Filter controls shared by the public properties page and the admin list

type Option = { value: string; label: string };
// The first option means "no filter"
export type Filter = {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
};
type Chip = { label: string; onRemove: () => void };

const isActive = ({ value, options }: Filter) => value !== options[0].value;

export const activePillClass = "bg-main-gold/12 text-primary-dark hover:bg-main-gold/20";

export const countLabel = (count: number) => `${count} ${count === 1 ? "property" : "properties"}`;

export const filterChips = (filters: Filter[]): Chip[] =>
  filters.filter(isActive).map(({ value, options, onChange }) => ({
    label: options.find((option) => option.value === value)?.label ?? value,
    onRemove: () => onChange(options[0].value),
  }));

export function FilterBar({
  search,
  onSearch,
  children,
}: {
  search: string;
  onSearch: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 md:h-12 md:gap-0 md:rounded-full md:border md:border-gray-200 md:bg-pure-white md:px-1.5 md:shadow-xs md:transition-colors md:focus-within:border-main-gold/70 md:focus-within:ring-2 md:focus-within:ring-main-gold/25">
      <div className="relative min-w-0 flex-1">
        <FiSearch
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-medium-gray"
        />
        <input
          type="search"
          placeholder="Search properties..."
          aria-label="Search properties"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          className="h-11 w-full rounded-full border border-gray-200 bg-pure-white pr-4 pl-10 text-sm text-primary-dark shadow-xs placeholder:text-light-gray focus:border-main-gold focus:ring-2 focus:ring-main-gold/30 focus:outline-none md:h-9 md:rounded-none md:border-0 md:bg-transparent md:shadow-none md:focus:ring-0"
        />
      </div>
      {children}
    </div>
  );
}

export function FilterDivider() {
  return <span aria-hidden="true" className="hidden h-5 w-px shrink-0 bg-gray-200 md:block" />;
}

// Desktop: one inline select per filter
export function FilterSelects({ filters }: { filters: Filter[] }) {
  return filters.map((filter) => (
    <div key={filter.label} className="hidden shrink-0 items-center md:flex">
      <FilterDivider />
      <Select value={filter.value} onValueChange={filter.onChange}>
        <SelectTrigger
          aria-label={filter.label}
          className={cn(
            "h-9 w-auto shrink-0 gap-1.5 rounded-full border-0 bg-transparent px-3.5 text-sm font-medium text-secondary-dark shadow-none hover:bg-light-section-background hover:text-primary-dark focus-visible:ring-2 focus-visible:ring-main-gold/40",
            isActive(filter) && activePillClass,
          )}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="center">
          {filter.options.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  ));
}

// Mobile: every filter in a bottom sheet; children add sections after the pill groups
export function FilterSheet({
  filters,
  activeCount,
  invalid = false,
  resultCount,
  canClear,
  onClear,
  open,
  onOpenChange,
  children,
}: {
  filters: Filter[];
  activeCount: number;
  invalid?: boolean;
  resultCount: number;
  canClear: boolean;
  onClear: () => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger
        className={cn(
          "inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-main-gold/40 focus-visible:outline-none md:hidden",
          invalid
            ? "border-destructive/60 bg-destructive/5 text-destructive"
            : activeCount > 0
              ? "border-main-gold/60 bg-main-gold/10 text-primary-dark"
              : "border-gray-200 bg-pure-white text-secondary-dark shadow-xs hover:border-gray-300",
        )}
      >
        <FiSliders className="h-4 w-4" aria-hidden="true" />
        <span>Filters</span>
        {activeCount > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-main-gold px-1.5 text-xs font-semibold text-primary-dark">
            {activeCount}
          </span>
        )}
      </SheetTrigger>
      <SheetContent
        side="bottom"
        className="max-h-[85vh] gap-5 overflow-y-auto rounded-t-2xl border-t-0 bg-pure-white px-5 pt-5 pb-6"
      >
        <SheetHeader className="p-0 text-left">
          <SheetTitle className="text-lg font-semibold text-primary-dark">Filters</SheetTitle>
        </SheetHeader>

        <div className="space-y-5">
          {filters.map((filter) => (
            <div key={filter.label} role="group" aria-label={filter.label}>
              <p className="mb-2.5 text-xs font-medium tracking-wide text-medium-gray uppercase">
                {filter.label}
              </p>
              <div className="flex flex-wrap gap-2">
                {filter.options.map(({ value, label }, index) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={filter.value === value}
                    onClick={() => filter.onChange(value)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                      filter.value === value
                        ? "border-main-gold bg-main-gold/15 text-primary-dark"
                        : "border-gray-200 text-secondary-dark hover:border-gray-300",
                    )}
                  >
                    {index === 0 ? "All" : label}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {children}
        </div>

        <div className="flex items-center gap-3 border-t border-gray-100 pt-4">
          <button
            type="button"
            onClick={onClear}
            disabled={!canClear}
            className="px-2 text-sm font-medium text-medium-gray hover:text-primary-dark disabled:opacity-40"
          >
            Clear all
          </button>
          <SheetClose
            className={cn(buttonVariants({ size: "lg" }), "ml-auto max-w-52 flex-1 rounded-full")}
          >
            Show {countLabel(resultCount)}
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// Mobile: applied filters under the bar, since the sheet hides them
export function FilterChips({ chips }: { chips: Chip[] }) {
  if (chips.length === 0) return null;
  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 md:hidden">
      {chips.map(({ label, onRemove }) => (
        <button
          key={label}
          type="button"
          onClick={onRemove}
          className="inline-flex items-center gap-1 rounded-full bg-main-gold/12 px-2.5 py-1 text-xs font-medium text-primary-dark hover:bg-main-gold/20"
        >
          <span>{label}</span>
          <FiX className="h-3 w-3 opacity-70" aria-hidden="true" />
          <span className="sr-only">Remove {label} filter</span>
        </button>
      ))}
    </div>
  );
}

export function ClearFiltersButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 font-medium text-gold-text underline underline-offset-2 hover:text-primary-dark"
    >
      Clear
    </button>
  );
}

export function SortSelect({
  value,
  options,
  onChange,
}: {
  value: string;
  options: Option[];
  onChange: (sortBy: string, sortOrder: string) => void;
}) {
  return (
    <Select
      value={value}
      onValueChange={(next) => {
        const [sortBy, sortOrder] = next.split("-");
        onChange(sortBy, sortOrder);
      }}
    >
      <SelectTrigger
        aria-label="Sort by"
        size="sm"
        className="h-8 gap-1 rounded-full border-0 bg-transparent px-2 text-sm font-medium text-secondary-dark shadow-none hover:bg-gray-100/80 hover:text-primary-dark focus-visible:ring-2 focus-visible:ring-main-gold/40"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" align="end">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function LayoutToggle({
  viewMode,
  onChange,
  listLabel = "List view",
  className,
}: {
  viewMode: "grid" | "list";
  onChange: (mode: "grid" | "list") => void;
  listLabel?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center rounded-full border border-gray-200 bg-pure-white p-0.5",
        className,
      )}
      role="group"
      aria-label="Layout"
    >
      {(
        [
          { mode: "grid", Icon: FiGrid, label: "Grid view" },
          { mode: "list", Icon: FiList, label: listLabel },
        ] as const
      ).map(({ mode, Icon, label }) => (
        <button
          key={mode}
          type="button"
          onClick={() => onChange(mode)}
          aria-label={label}
          aria-pressed={viewMode === mode}
          className={cn(
            "rounded-full p-1.5 transition-colors",
            viewMode === mode
              ? "bg-main-gold text-primary-dark"
              : "text-medium-gray hover:text-primary-dark",
          )}
        >
          <Icon className="h-3.5 w-3.5" />
        </button>
      ))}
    </div>
  );
}

// Stands in for the bar and the results row while a page loads
export function FilterBarSkeleton() {
  return (
    <div>
      <div className="flex items-center gap-2 md:hidden">
        <Skeleton className="h-11 flex-1 rounded-full" />
        <Skeleton className="h-11 w-24 rounded-full" />
      </div>
      <Skeleton className="hidden h-12 w-full rounded-full md:block" />

      <div className="mt-3 flex items-center justify-between gap-3">
        <Skeleton className="h-4 w-24" />
        <div className="flex items-center gap-2 sm:gap-3">
          <Skeleton className="h-8 w-28 rounded-full" />
          <Skeleton className="hidden h-8 w-16 rounded-full sm:block" />
        </div>
      </div>
    </div>
  );
}
