"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminActions({
  internshipId,
  currentStatus,
}: {
  internshipId: string;
  currentStatus: string;
}) {
  const [loading, setLoading] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleAction = async (
    status: "APPROVED" | "REJECTED",
    rejectionReason?: string
  ) => {
    if (status === "REJECTED" && (!rejectionReason || !rejectionReason.trim())) {
      setError("Please write a rejection comment.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/internships/${internshipId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, rejectionReason }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Action failed.");
      } else {
        setShowReject(false);
        setReason("");
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2 min-w-[190px]">
      {!showReject ? (
        <div className="flex flex-col gap-2">
          {currentStatus !== "APPROVED" && (
            <button
              type="button"
              onClick={() => handleAction("APPROVED")}
              disabled={loading}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition disabled:opacity-50"
            >
              {loading ? "Processing..." : "Approve"}
            </button>
          )}
          {currentStatus !== "REJECTED" && (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setShowReject(true);
              }}
              disabled={loading}
              className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition disabled:opacity-50"
            >
              Reject with Comment
            </button>
          )}
        </div>
      ) : (
        <div className="bg-red-50 p-3 rounded-xl border border-red-200">
          <p className="text-xs font-bold text-red-800 mb-1.5">Rejection Reason</p>
          {error && <p className="text-xs text-red-600 mb-1.5 font-medium">{error}</p>}
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain what the company should fix..."
            rows={3}
            className="w-full text-xs p-2 border border-red-200 rounded-lg mb-2 bg-white focus:ring-2 focus:ring-red-400 outline-none"
          ></textarea>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleAction("REJECTED", reason)}
              disabled={loading}
              className="flex-1 bg-red-600 text-white px-2.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-red-700 disabled:opacity-50"
            >
              {loading ? "Saving..." : "Confirm Reject"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowReject(false);
                setError(null);
              }}
              className="flex-1 bg-slate-200 text-slate-700 px-2.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-slate-300"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}