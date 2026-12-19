"use client";

import { useState } from "react";
import { FiCheck, FiMail, FiPhone, FiRotateCcw } from "react-icons/fi";
import type { Inquiry } from "@sunrise/shared";
import { cn } from "cn";
import { getErrorMessage } from "@/lib/errors";
import { useInquiries, useUpdateInquiryStatus } from "@/queries/inquiries";
import { AdminLoadingState } from "@/components/admin/AdminLoadingState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const FILTERS = [
  { value: "new", label: "New" },
  { value: "handled", label: "Handled" },
  { value: "all", label: "All" },
];

export default function AdminInquiries() {
  const [status, setStatus] = useState("new");
  const [page, setPage] = useState(1);
  const { data, isPending, isFetching, error } = useInquiries({ status, page, limit: 20 });
  const updateStatus = useUpdateInquiryStatus();

  const inquiries = data?.inquiries ?? [];
  const pagination = data?.pagination;
  const toggleHandled = (inquiry: Inquiry) =>
    updateStatus.mutate({ id: inquiry._id, status: inquiry.status === "new" ? "handled" : "new" });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-dark">Inquiries</h1>
          <p className="text-medium-gray mt-1">Messages from the contact form ({data?.newCount ?? 0} new)</p>
        </div>
        <div className="flex rounded-lg border border-gray-300 overflow-hidden" role="group" aria-label="Filter inquiries">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={status === f.value}
              onClick={() => {
                setStatus(f.value);
                setPage(1);
              }}
              className={cn(
                "px-4 py-2 text-sm font-medium transition-colors",
                status === f.value ? "bg-main-gold text-pure-white" : "bg-pure-white text-medium-gray hover:bg-gray-50"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div role="alert" className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600">
          {getErrorMessage(error, "Failed to load inquiries")}
        </div>
      )}

      {isPending ? (
        <AdminLoadingState message="Loading inquiries..." />
      ) : inquiries.length === 0 ? (
        <div className="bg-pure-white rounded-lg shadow-md border border-gray-200 p-12 text-center">
          <FiMail className="w-10 h-10 text-medium-gray mx-auto mb-3" />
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
                "bg-pure-white rounded-lg shadow-md border p-4 sm:p-6",
                inq.status === "new" ? "border-main-gold/50" : "border-gray-200"
              )}
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-semibold text-primary-dark break-words">{inq.subject}</h2>
                    {inq.status === "new" && <Badge className="rounded-full">New</Badge>}
                  </div>
                  <p className="text-sm text-medium-gray mt-1">
                    {inq.name} · {new Date(inq.createdAt).toLocaleString()}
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

              <p className="text-secondary-dark mt-4 whitespace-pre-line break-words">{inq.message}</p>

              <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-sm">
                <a
                  href={`mailto:${inq.email}?subject=${encodeURIComponent(`Re: ${inq.subject}`)}`}
                  className="flex items-center gap-1 text-main-gold hover:text-dark-gold break-all"
                >
                  <FiMail className="w-4 h-4 flex-shrink-0" /> {inq.email}
                </a>
                {inq.phone && (
                  <a href={`tel:${inq.phone}`} className="flex items-center gap-1 text-main-gold hover:text-dark-gold">
                    <FiPhone className="w-4 h-4" /> {inq.phone}
                  </a>
                )}
                {inq.property && (
                  <span className="text-medium-gray">
                    Property: {inq.property.name}
                    {inq.property.location?.city && `, ${inq.property.location.city}`}
                  </span>
                )}
                {inq.propertyInterest && (
                  <span className="text-medium-gray capitalize">Interest: {inq.propertyInterest}</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-3">
          <Button variant="outline" disabled={!pagination.hasPrevPage || isFetching} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-sm text-medium-gray">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <Button variant="outline" disabled={!pagination.hasNextPage || isFetching} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
