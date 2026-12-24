"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FiCheck, FiMail, FiPhone, FiRotateCcw } from "react-icons/fi";
import type { Inquiry } from "@sunrise/shared";
import { cn } from "cn";
import { getErrorMessage } from "@/lib/errors";
import { formatDateTime } from "@/lib/format";
import { useInquiries, useUpdateInquiryStatus } from "@/queries/inquiries";
import { AdminLoadingState } from "@/components/admin/AdminLoadingState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const FILTERS = [
  { value: "new", label: "New" },
  { value: "handled", label: "Handled" },
  { value: "all", label: "All" },
];

export default function AdminInquiriesPage() {
  // useSearchParams needs a Suspense boundary for the static build
  return (
    <Suspense fallback={<AdminLoadingState message="Loading inquiries..." />}>
      <AdminInquiries />
    </Suspense>
  );
}

// Filter and page live in the URL, so a reload or Back keeps the same view
function AdminInquiries() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status") || "new";
  const page = Number(searchParams.get("page")) || 1;
  const setView = (next: { status?: string; page?: number }) => {
    const params = new URLSearchParams();
    const nextStatus = next.status ?? status;
    if (nextStatus !== "new") params.set("status", nextStatus);
    if (next.page && next.page > 1) params.set("page", String(next.page));
    const search = params.toString();
    window.history.pushState(null, "", search ? `?${search}` : window.location.pathname);
  };
  const { data, isPending, isFetching, error } = useInquiries({ status, page, limit: 20 });
  const updateStatus = useUpdateInquiryStatus();

  const inquiries = data?.inquiries ?? [];
  const pagination = data?.pagination;
  const toggleHandled = (inquiry: Inquiry) =>
    updateStatus.mutate({ id: inquiry._id, status: inquiry.status === "new" ? "handled" : "new" });

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-primary-dark">Inquiries</h1>
          <p className="mt-1 text-medium-gray">
            Messages from the contact form ({data?.newCount ?? 0} new)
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
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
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

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
        >
          {getErrorMessage(error, "Failed to load inquiries")}
        </div>
      )}

      {isPending ? (
        <AdminLoadingState message="Loading inquiries..." />
      ) : inquiries.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-pure-white p-12 text-center shadow-md">
          <FiMail className="mx-auto mb-3 h-10 w-10 text-medium-gray" />
          <p className="text-medium-gray">
            {status === "new" ? "No new inquiries. You're all caught up." : "No inquiries yet."}
          </p>
        </div>
      ) : (
        <ul className={cn("space-y-4", isFetching && "opacity-60")}>
          {inquiries.map((inq) => (
            <li
              key={inq._id}
              className={cn(
                "rounded-lg border bg-pure-white p-4 shadow-md sm:p-6",
                inq.status === "new" ? "border-main-gold/50" : "border-gray-200",
              )}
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

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            disabled={!pagination.hasPrevPage || isFetching}
            onClick={() => setView({ page: page - 1 })}
          >
            Previous
          </Button>
          <span className="text-sm text-medium-gray">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            disabled={!pagination.hasNextPage || isFetching}
            onClick={() => setView({ page: page + 1 })}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
