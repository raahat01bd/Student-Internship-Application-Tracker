"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ApplicantActions({
  applicationId,
  currentStatus,
  initialInterviewDate = "",
  initialInterviewDetails = "",
}: {
  applicationId: string;
  currentStatus: string;
  initialInterviewDate?: string;
  initialInterviewDetails?: string;
}) {
  const [status, setStatus] = useState(currentStatus);
  const [interviewDate, setInterviewDate] = useState(initialInterviewDate);
  const [interviewDetails, setInterviewDetails] = useState(initialInterviewDetails);
  const [loading, setLoading] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const router = useRouter();

  const updateApplication = async (
    newStatus: string,
    dateVal?: string,
    detailsVal?: string
  ) => {
    setLoading(true);
    setSavedMsg("");
    const res = await fetch(`/api/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: newStatus,
        interviewDate: dateVal || null,
        interviewDetails: detailsVal || null,
      }),
    });
    setLoading(false);
    if (res.ok) {
      setSavedMsg("Saved!");
      router.refresh();
      setTimeout(() => setSavedMsg(""), 2000);
    } else {
      alert("Failed to update applicant status.");
    }
  };

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value;
    setStatus(newStatus);
    if (newStatus !== "INTERVIEW") {
      await updateApplication(newStatus, interviewDate, interviewDetails);
    }
  };

  return (
    <div className="flex flex-col items-end gap-2 min-w-[240px]">
      <div className="flex items-center gap-2">
        <select
          value={status}
          onChange={handleStatusChange}
          disabled={loading}
          className={`px-3 py-2 rounded-lg text-sm font-semibold border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
            status === "APPLIED"
              ? "bg-blue-50 text-blue-700 border-blue-200"
              : status === "SHORTLISTED"
              ? "bg-amber-50 text-amber-700 border-amber-200"
              : status === "INTERVIEW"
              ? "bg-purple-50 text-purple-700 border-purple-200"
              : status === "SELECTED" || status === "ACCEPTED"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-red-50 text-red-700 border-red-200"
          } disabled:opacity-50`}
        >
          <option value="APPLIED">APPLIED</option>
          <option value="SHORTLISTED">SHORTLISTED</option>
          <option value="INTERVIEW">INTERVIEW</option>
          <option value="SELECTED">SELECTED</option>
          <option value="REJECTED">REJECTED</option>
        </select>
        {savedMsg && <span className="text-xs text-emerald-600 font-semibold">{savedMsg}</span>}
      </div>

      {status === "INTERVIEW" && (
        <div className="w-full bg-purple-50 border border-purple-200 rounded-xl p-3 space-y-2">
          <p className="text-xs font-bold text-purple-800">Schedule Interview</p>
          <input
            type="datetime-local"
            value={interviewDate}
            onChange={(e) => setInterviewDate(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs border border-purple-200 rounded-lg bg-white"
          />
          <input
            type="text"
            value={interviewDetails}
            onChange={(e) => setInterviewDetails(e.target.value)}
            placeholder="Zoom/Meet link or Room #..."
            className="w-full px-2.5 py-1.5 text-xs border border-purple-200 rounded-lg bg-white"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => updateApplication("INTERVIEW", interviewDate, interviewDetails)}
            className="w-full bg-purple-600 text-white text-xs font-semibold py-1.5 rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Interview Details"}
          </button>
        </div>
      )}
    </div>
  );
}