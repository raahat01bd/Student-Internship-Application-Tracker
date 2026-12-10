"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface ApplyButtonProps {
  internshipId: string;
  internshipTitle?: string;
  defaultCvUrl?: string | null;
  alreadyApplied?: boolean;
}

export default function ApplyButton({
  internshipId,
  internshipTitle,
  defaultCvUrl,
  alreadyApplied = false,
}: ApplyButtonProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [applied, setApplied] = useState(alreadyApplied);

  const handleApply = async () => {
    if (!cvFile && !defaultCvUrl) {
      return setError("Please upload a CV or set a default CV in your profile.");
    }
    setLoading(true);
    setError(null);

    try {
      let finalCvUrl = defaultCvUrl || "";

      if (cvFile) {
        const formData = new FormData();
        formData.append("file", cvFile);

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) {
          throw new Error(uploadData.error || "CV upload failed");
        }
        finalCvUrl = uploadData.url;
      }

      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ internshipId, cvUrl: finalCvUrl }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess(true);
        setApplied(true);
        router.refresh();
        setTimeout(() => {
          setIsOpen(false);
          setSuccess(false);
          setCvFile(null);
        }, 1600);
      } else {
        setError(data.error || "Something went wrong.");
      }
    } catch (err) {
      setError((err as Error).message || "Failed to submit application. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (applied && !isOpen) {
    return (
      <button
        type="button"
        disabled
        className="w-full bg-emerald-50 text-emerald-700 border border-emerald-200 py-2 rounded-lg text-sm font-semibold cursor-default flex items-center justify-center gap-1.5"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
        </svg>
        Applied
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setIsOpen(true);
        }}
        className="w-full bg-indigo-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
      >
        Apply Now
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white p-6 rounded-2xl shadow-xl max-w-md w-full">
            <h3 className="text-xl font-bold text-slate-800 mb-1">Apply for Internship</h3>
            {internshipTitle && (
              <p className="text-sm text-indigo-600 font-medium mb-4">{internshipTitle}</p>
            )}

            {error && (
              <p className="text-red-600 bg-red-50 border border-red-200 p-2.5 rounded-lg mb-3 text-sm">
                {error}
              </p>
            )}
            {success && (
              <div className="text-emerald-700 bg-emerald-50 border border-emerald-200 p-4 rounded-xl mb-2 text-sm font-semibold flex items-center gap-2">
                <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Application submitted successfully!
              </div>
            )}

            {!success && (
              <>
                {defaultCvUrl ? (
                  <div className="mb-4 bg-green-50 p-3 rounded-lg border border-green-200 flex items-center justify-between">
                    <p className="text-sm text-green-800 font-medium">Saved Profile CV ready</p>
                    <a
                      href={defaultCvUrl}
                      download="My_CV.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-green-700 underline font-semibold"
                    >
                      Preview CV
                    </a>
                  </div>
                ) : (
                  <p className="text-sm text-orange-700 bg-orange-50 border border-orange-200 p-3 rounded-lg mb-4">
                    No default CV saved in your profile. Please upload your CV below.
                  </p>
                )}

                <p className="text-sm text-slate-600 mb-2">
                  {defaultCvUrl
                    ? "Upload a different CV (optional):"
                    : "Upload your CV (PDF, JPG, PNG - Max 4MB):"}
                </p>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg mb-4 text-sm focus:ring-2 focus:ring-indigo-500"
                />
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleApply}
                    disabled={loading}
                    className="px-5 py-2 text-sm bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition disabled:opacity-50"
                  >
                    {loading ? "Submitting..." : "Submit Application"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}