"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export interface AccountRequestItem {
  id: string;
  name: string;
  email: string;
  role: string;
  company: {
    name: string;
    website: string | null;
    description: string | null;
  } | null;
}

export default function AccountRequests({ requests }: { requests: AccountRequestItem[] }) {
  const [open, setOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const router = useRouter();

  const handleAction = async (userId: string, action: "APPROVE" | "REJECT") => {
    setBusyId(userId);
    await fetch("/api/admin/approvals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, action }),
    });
    setBusyId(null);
    router.refresh();
  };

  return (
    <div className="bg-white rounded-2xl border border-amber-200 shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-6 py-4 flex items-center justify-between bg-amber-50 hover:bg-amber-100/70 transition text-left"
      >
        <div>
          <h3 className="text-base font-bold text-amber-900">
            New Company &amp; Admin Account Requests ({requests.length})
          </h3>
          <p className="text-xs text-amber-700 mt-0.5">
            Click to review company details and approve or reject pending account requests.
          </p>
        </div>
        <span className="text-sm font-bold text-amber-800">{open ? "Hide ▲" : "Review ▼"}</span>
      </button>

      {open && (
        <div className="p-6 divide-y divide-slate-100">
          {requests.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-4">No pending account requests.</p>
          ) : (
            requests.map((req) => (
              <div
                key={req.id}
                className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800">{req.name}</span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        req.role === "ADMIN"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {req.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{req.email}</p>
                  {req.role === "RECRUITER" && (
                    <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200 mt-2">
                      {req.company ? (
                        <>
                          <p>
                            <span className="font-semibold">Company:</span> {req.company.name}
                          </p>
                          <p>
                            <span className="font-semibold">Website:</span>{" "}
                            {req.company.website || "Not provided"}
                          </p>
                          <p>
                            <span className="font-semibold">About:</span>{" "}
                            {req.company.description || "Not provided"}
                          </p>
                        </>
                      ) : (
                        <p className="text-amber-700 font-medium">
                          Company profile not filled yet.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === req.id}
                    onClick={() => handleAction(req.id, "APPROVE")}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === req.id}
                    onClick={() => handleAction(req.id, "REJECT")}
                    className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}