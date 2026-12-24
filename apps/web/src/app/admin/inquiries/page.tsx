"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FiCheck, FiMail, FiPhone, FiRotateCcw, FiSearch } from "react-icons/fi";
import type { Inquiry } from "@sunrise/shared";
import { cn } from "cn";
import { formatDateTime } from "@/lib/format";
import { useLastPage } from "@/lib/use-last-page";
import { useSearchInput } from "@/lib/use-search-input";
import { useInquiries, useUpdateInquiryStatus } from "@/queries/inquiries";
import { LoadError } from "@/components/admin/LoadError";
import { Pager } from "@/components/Pager";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

const FILTERS = [
  { value: "new", label: "New" },
  { value: "handled", label: "Handled" },
  { value: "all", label: "All" },
];

const EMPTY: Record<string, string> = {
  new: "No new inquiries. You're all caught up.",
  handled: "No handled inquiries yet.",
  all: "No inquiries yet.",
};

export default function AdminInquiriesPage() {
  // useSearchParams needs a Suspense boundary for the static build
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-primary-dark">Inquiries</h1>
              <p className="mt-1 text-medium-gray">Messages from the contact form</p>
            </div>
            <Skeleton className="h-9 w-52 rounded-full" />
          </div>
          <InquiriesSkeleton />
        </div>
      }
    >
      <AdminInquiries />
    </Suspense>
  );
}

function InquiriesSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <span role="status" className="sr-only">
        Loading inquiries
      </span>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="surface p-4 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
            </div>
            <Skeleton className="h-8 w-28" />
          </div>
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-2/3" />
          <Skeleton className="mt-4 h-4 w-40" />
        </div>
      ))}
    </div>
  );
}

// Filter, search and page live in the URL, so a reload or Back keeps the same view
function AdminInquiries() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status") || "new";
  const page = Number(searchParams.get("page")) || 1;
  const search = searchParams.get("search") ?? "";
  const setView = (next: { status?: string; search?: string; page?: number }) => {
    const params = new URLSearchParams();
    const nextStatus = next.status ?? status;
    const nextSearch = next.search ?? search;
    if (nextStatus !== "new") params.set("status", nextStatus);
    if (nextSearch) params.set("search", nextSearch);
    if (next.page && next.page > 1) params.set("page", String(next.page));
    const query = params.toString();
    window.history.pushState(null, "", query ? `?${query}` : window.location.pathname);
  };
  const goToPage = (next: number) => {
    setView({ page: next });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const [searchInput, setSearchInput] = useSearchInput(search, (next) => setView({ search: next }));
  const { data, isPending, isPlaceholderData, error, refetch } = useInquiries({
    status,
    search: search || undefined,
    page,
    limit: 20,
  });
  const updateStatus = useUpdateInquiryStatus();

  const inquiries = data?.inquiries ?? [];
  const pagination = data?.pagination;
  useLastPage(page, isPlaceholderData ? undefined : pagination?.totalPages);

  const toggleHandled = (inquiry: Inquiry) =>
    updateStatus.mutate({ id: inquiry._id, status: inquiry.status === "new" ? "handled" : "new" });

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-primary-dark">Inquiries</h1>
          <p className="mt-1 text-medium-gray">
            Messages from the contact form{data && ` (${data.newCount} new)`}
          </p>
        </div>
        <div
          className="flex items-center rounded-full border border-gray-200 bg-pure-white p-0.5"
          role="group"
          aria-label="Filter inquiries"
        >
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={status === f.value}
              onClick={() => setView({ status: f.value })}
              className={cn(
                "rounded-full px-4 py-2.5 text-sm font-medium transition-colors md:py-1.5",
                status === f.value
                  ? "bg-main-gold text-primary-dark"
                  : "text-medium-gray hover:text-primary-dark",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div role="search" className="relative">
        <FiSearch
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-medium-gray"
        />
        <Input
          type="search"
          aria-label="Search inquiries"
          placeholder="Search by name, email, phone or message"
          maxLength={100}
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="pl-10"
        />
      </div>

      {isPending ? (
        <InquiriesSkeleton />
      ) : !data ? (
        <LoadError title="Couldn't load the inquiries" error={error} retry={() => refetch()} />
      ) : inquiries.length === 0 ? (
        <div className="surface p-12 text-center">
          <FiMail className="mx-auto mb-3 h-10 w-10 text-medium-gray" />
          <p className="break-words text-medium-gray">
            {search
              ? `No ${status === "all" ? "" : `${status} `}inquiries match “${search}”.`
              : EMPTY[status]}
          </p>
          {search && status !== "all" && (
            <Button variant="outline" className="mt-4" onClick={() => setView({ status: "all" })}>
              Search all inquiries
            </Button>
          )}
        </div>
      ) : (
        <ul className={cn("space-y-4", isPlaceholderData && "opacity-60")}>
          {inquiries.map((inq) => (
            <li
              key={inq._id}
              className={cn("surface p-4 sm:p-6", inq.status === "new" && "border-main-gold/50")}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold break-words text-primary-dark">{inq.subject}</h2>
                    {inq.status === "new" && <Badge className="rounded-full">New</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-medium-gray">
                    {inq.name} · {formatDateTime(inq.createdAt)}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleHandled(inq)}
                  disabled={updateStatus.isPending && updateStatus.variables?.id === inq._id}
                  className="self-start text-medium-gray"
                >
                  {inq.status === "new" ? (
                    <>
                      <FiCheck /> Mark handled
                    </>
                  ) : (
                    <>
                      <FiRotateCcw /> Mark new
                    </>
                  )}
                </Button>
              </div>

              <p className="mt-4 break-words whitespace-pre-line text-secondary-dark">
                {inq.message}
              </p>

              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <a
                  href={`mailto:${inq.email}?subject=${encodeURIComponent(`Re: ${inq.subject}`)}`}
                  className="flex items-center gap-1 break-all text-gold-text hover:text-primary-dark"
                >
                  <FiMail className="h-4 w-4 flex-shrink-0" /> {inq.email}
                </a>
                {inq.phone && (
                  <a
                    href={`tel:${inq.phone}`}
                    className="flex items-center gap-1 text-gold-text hover:text-primary-dark"
                  >
                    <FiPhone className="h-4 w-4" /> {inq.phone}
                  </a>
                )}
                {inq.property && (
                  <span className="text-medium-gray">
                    Property:{" "}
                    <Link
                      href={`/admin/properties/${inq.property._id}/view`}
                      className="font-medium text-gold-text hover:underline"
                    >
                      {inq.property.name}
                    </Link>
                    {inq.property.location?.city && `, ${inq.property.location.city}`}
                  </span>
                )}
                {inq.propertyInterest && (
                  <span className="text-medium-gray capitalize">
                    Interest: {inq.propertyInterest}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {pagination && <Pager pagination={pagination} onPage={goToPage} />}
    </div>
  );
}
