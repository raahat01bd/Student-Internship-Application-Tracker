"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export interface RecruiterInternshipSummary {
  id: string;
  title: string;
  description: string;
  requirements: string;
  deadline: string;
  status: string;
  jobType: string;
  hours: string | null;
  salary: string | null;
  vacancy: number;
  rejectionReason: string | null;
  applicantsCount: number;
}

export default function RecruiterActions({
  internship,
}: {
  internship: RecruiterInternshipSummary;
}) {
  const router = useRouter();
  const [showView, setShowView] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${internship.title}"?`)) return;
    setDeleting(true);
    const res = await fetch(`/api/internships/${internship.id}`, {
      method: "DELETE",
    });
    setDeleting(false);
    if (res.ok) router.refresh();
    else alert("Failed to delete internship.");
  };

  return (
    <>
      <div className="flex flex-wrap gap-2 w-full md:w-auto mt-2 md:mt-0">
        <button
          type="button"
          onClick={() => setShowView(true)}
          className="px-3.5 py-2 rounded-lg text-sm border border-slate-200 text-slate-700 hover:bg-slate-100 transition font-medium"
        >
          View
        </button>

        <Link
          href={`/recruiter/edit/${internship.id}`}
          className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
            internship.status === "REJECTED"
              ? "bg-amber-500 text-white hover:bg-amber-600"
              : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
          }`}
        >
          {internship.status === "REJECTED" ? "Edit & Resubmit" : "Edit"}
        </Link>

        <Link
          href={`/recruiter/applicants/${internship.id}`}
          className="text-center bg-slate-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-slate-900 transition font-medium"
        >
          Applicants ({internship.applicantsCount})
        </Link>

        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="text-center bg-red-100 text-red-600 px-3.5 py-2 rounded-lg text-sm hover:bg-red-200 transition font-medium disabled:opacity-50"
        >
          {deleting ? "Deleting..." : "Delete"}
        </button>
      </div>

      {showView && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">{internship.title}</h2>
                <span
                  className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    internship.status === "APPROVED"
                      ? "bg-green-100 text-green-700"
                      : internship.status === "PENDING"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {internship.status}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowView(false)}
                className="text-slate-400 hover:text-slate-700 text-xl font-bold px-2"
              >
                ✕
              </button>
            </div>

            {internship.status === "REJECTED" && internship.rejectionReason && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                <strong>Admin Rejection Comment:</strong> {internship.rejectionReason}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl mb-4 text-sm">
              <p><strong>Job Type:</strong> {internship.jobType}</p>
              <p><strong>Vacancy:</strong> {internship.vacancy}</p>
              <p><strong>Salary:</strong> {internship.salary || "Negotiable"}</p>
              <p><strong>Hours:</strong> {internship.hours || "Not specified"}</p>
              <p><strong>Deadline:</strong> {new Date(internship.deadline).toLocaleDateString()}</p>
              <p><strong>Applicants:</strong> {internship.applicantsCount}</p>
            </div>

            <div className="space-y-3 text-sm text-slate-700 mb-6">
              <div>
                <h4 className="font-bold text-slate-800">Description</h4>
                <p className="whitespace-pre-line">{internship.description}</p>
              </div>
              <div>
                <h4 className="font-bold text-slate-800">Requirements</h4>
                <p className="whitespace-pre-line">{internship.requirements}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowView(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm hover:bg-slate-50"
              >
                Close
              </button>
              <Link
                href={`/recruiter/edit/${internship.id}`}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
              >
                {internship.status === "REJECTED" ? "Edit & Resubmit" : "Edit Post"}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}