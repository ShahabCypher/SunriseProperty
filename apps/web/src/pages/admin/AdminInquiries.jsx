import { useState, useEffect, useCallback } from "react";
import { FiMail, FiPhone, FiCheck, FiRotateCcw } from "react-icons/fi";
import inquiryService from "services/inquiryService";
import AdminLoadingState from "components/admin/AdminLoadingState";
import { getErrorMessage } from "utils/errors";

const FILTERS = [
  { value: "new", label: "New" },
  { value: "handled", label: "Handled" },
  { value: "all", label: "All" },
];

const AdminInquiries = () => {
  const [status, setStatus] = useState("new");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await inquiryService.getInquiries({ status, page, limit: 20 });
      setData(res.data);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load inquiries"));
    } finally {
      setLoading(false);
    }
  }, [status, page]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleHandled = async (inquiry) => {
    setUpdatingId(inquiry._id);
    try {
      await inquiryService.updateStatus(
        inquiry._id,
        inquiry.status === "new" ? "handled" : "new"
      );
      await load();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update inquiry"));
    } finally {
      setUpdatingId(null);
    }
  };

  const inquiries = data?.inquiries || [];
  const pagination = data?.pagination || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-dark">Inquiries</h1>
          <p className="text-medium-gray mt-1">
            Messages from the contact form ({data?.newCount ?? 0} new)
          </p>
        </div>
        <div
          className="flex rounded-lg border border-gray-300 overflow-hidden"
          role="group"
          aria-label="Filter inquiries"
        >
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={status === f.value}
              onClick={() => {
                setStatus(f.value);
                setPage(1);
              }}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                status === f.value
                  ? "bg-main-gold text-pure-white"
                  : "bg-pure-white text-medium-gray hover:bg-gray-50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {loading && !data ? (
        <AdminLoadingState message="Loading inquiries..." />
      ) : inquiries.length === 0 ? (
        <div className="bg-pure-white rounded-lg shadow-md border border-gray-200 p-12 text-center">
          <FiMail className="w-10 h-10 text-medium-gray mx-auto mb-3" />
          <p className="text-medium-gray">
            {status === "new" ? "No new inquiries. You're all caught up." : "No inquiries yet."}
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {inquiries.map((inq) => (
            <li
              key={inq._id}
              className={`bg-pure-white rounded-lg shadow-md border p-4 sm:p-6 ${
                inq.status === "new" ? "border-main-gold/50" : "border-gray-200"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-semibold text-primary-dark break-words">
                      {inq.subject}
                    </h2>
                    {inq.status === "new" && (
                      <span className="px-2 py-0.5 text-xs rounded-full bg-main-gold text-pure-white">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-medium-gray mt-1">
                    {inq.name} · {new Date(inq.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleHandled(inq)}
                  disabled={updatingId === inq._id}
                  className="flex items-center gap-2 self-start px-3 py-1.5 text-sm rounded-lg border border-gray-300 text-medium-gray hover:bg-gray-50 disabled:opacity-50"
                >
                  {inq.status === "new" ? (
                    <>
                      <FiCheck className="w-4 h-4" /> Mark handled
                    </>
                  ) : (
                    <>
                      <FiRotateCcw className="w-4 h-4" /> Mark new
                    </>
                  )}
                </button>
              </div>

              <p className="text-secondary-dark mt-4 whitespace-pre-line break-words">
                {inq.message}
              </p>

              <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-sm">
                <a
                  href={`mailto:${inq.email}?subject=${encodeURIComponent(`Re: ${inq.subject}`)}`}
                  className="flex items-center gap-1 text-main-gold hover:text-dark-gold break-all"
                >
                  <FiMail className="w-4 h-4 flex-shrink-0" /> {inq.email}
                </a>
                {inq.phone && (
                  <a
                    href={`tel:${inq.phone}`}
                    className="flex items-center gap-1 text-main-gold hover:text-dark-gold"
                  >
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
                  <span className="text-medium-gray capitalize">
                    Interest: {inq.propertyInterest}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-3">
          <button
            type="button"
            disabled={!pagination.hasPrevPage || loading}
            onClick={() => setPage((p) => p - 1)}
            className="px-4 py-2 rounded-lg border border-gray-300 text-medium-gray disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-medium-gray">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={!pagination.hasNextPage || loading}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 rounded-lg border border-gray-300 text-medium-gray disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminInquiries;
