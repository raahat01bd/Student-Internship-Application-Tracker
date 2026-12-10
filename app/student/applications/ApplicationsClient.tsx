"use client";

import { useState, useMemo } from "react";
import ApplyButton from "../browse/ApplyButton";

export interface StudentApplicationItem {
  id: string;
  status: string;
  cvUrl: string;
  createdAt: string;
  interviewDate: string | null;
  interviewDetails: string | null;
  internship: {
    id: string;
    title: string;
    company: {
      name: string;
    };
  };
}

export interface RunningJobItem {
  id: string;
  title: string;
  description: string;
  deadline: string;
  jobType: string;
  salary: string | null;
  vacancy: number;
  companyName: string;
  alreadyApplied: boolean;
}

const STATUS_BADGE: Record<string, string> = {
  APPLIED: "bg-blue-100 text-blue-700",
  SHORTLISTED: "bg-amber-100 text-amber-700",
  INTERVIEW: "bg-purple-100 text-purple-700",
  SELECTED: "bg-emerald-100 text-emerald-700",
  ACCEPTED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
};

export default function ApplicationsClient({
  applications,
  runningJobs,
  defaultCvUrl,
}: {
  applications: StudentApplicationItem[];
  runningJobs: RunningJobItem[];
  defaultCvUrl: string | null;
}) {
  const [viewMode, setViewMode] = useState<"MY_APPS" | "ALL_JOBS">("MY_APPS");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((app) => {
      const normalizedStatus = app.status === "ACCEPTED" ? "SELECTED" : app.status;
      const matchesStatus =
        statusFilter === "ALL" ||
        statusFilter === "APPLIED" ||
        normalizedStatus === statusFilter;
      const matchesQuery =
        !q ||
        app.internship.title.toLowerCase().includes(q) ||
        app.internship.company.name.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [applications, statusFilter, search]);

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return runningJobs.filter(
      (job) =>
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.companyName.toLowerCase().includes(q)
    );
  }, [runningJobs, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setViewMode("MY_APPS")}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
            viewMode === "MY_APPS"
              ? "bg-indigo-600 text-white shadow"
              : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
          }`}
        >
          My Applied Posts ({applications.length})
        </button>
        <button
          type="button"
          onClick={() => setViewMode("ALL_JOBS")}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
            viewMode === "ALL_JOBS"
              ? "bg-indigo-600 text-white shadow"
              : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
          }`}
        >
          All Running Internships ({runningJobs.length})
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {viewMode === "MY_APPS" ? (
          <div className="flex flex-wrap gap-2">
            {["ALL", "APPLIED", "SHORTLISTED", "INTERVIEW", "SELECTED", "REJECTED"].map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    statusFilter === st
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {st === "APPLIED" ? "APPLIED (ALL)" : st}
                </button>
              )
            )}
          </div>
        ) : (
          <p className="text-sm font-medium text-slate-600">
            Showing all approved &amp; running internship posts
          </p>
        )}

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search internship or company..."
          className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none md:w-64"
        />
      </div>

      {viewMode === "MY_APPS" ? (
        filtered.length === 0 ? (
          <div className="bg-white p-10 rounded-xl border border-slate-200 text-center text-slate-500">
            No applications found for this filter.
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">Internship</th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">Company</th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">Applied On</th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">Interview Info</th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">CV</th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filtered.map((app) => {
                    const displayStatus =
                      app.status === "ACCEPTED" ? "SELECTED" : app.status;
                    return (
                      <tr key={app.id} className="hover:bg-slate-50 transition">
                        <td className="px-6 py-4 font-medium text-slate-800">
                          {app.internship.title}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {app.internship.company.name}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-500">
                          {new Date(app.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-600">
                          {app.interviewDate || app.interviewDetails ? (
                            <div className="bg-purple-50 border border-purple-100 rounded-lg p-2">
                              {app.interviewDate && (
                                <p className="font-semibold text-purple-800">
                                  {new Date(app.interviewDate).toLocaleString()}
                                </p>
                              )}
                              {app.interviewDetails && (
                                <p className="text-purple-700 mt-0.5">{app.interviewDetails}</p>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <a
                            href={app.cvUrl}
                            download="CV.pdf"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-indigo-600 hover:underline font-medium"
                          >
                            View CV
                          </a>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 text-xs font-semibold rounded-full ${
                              STATUS_BADGE[app.status] || "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {displayStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : filteredJobs.length === 0 ? (
        <div className="bg-white p-10 rounded-xl border border-slate-200 text-center text-slate-500">
          No running internships available.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col"
            >
              <h3 className="text-lg font-bold text-slate-800">{job.title}</h3>
              <p className="text-sm text-indigo-600 font-medium mb-3">{job.companyName}</p>
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {job.jobType}
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                  {job.salary || "Negotiable"}
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                  {job.vacancy} Vacancy
                </span>
              </div>
              <p className="text-sm text-slate-600 line-clamp-2 mb-4 flex-grow">
                {job.description}
              </p>
              <p className="text-xs text-slate-500 mb-3">
                Deadline:{" "}
                <span className="font-semibold text-red-500">
                  {new Date(job.deadline).toLocaleDateString()}
                </span>
              </p>
              <ApplyButton
                internshipId={job.id}
                internshipTitle={job.title}
                defaultCvUrl={defaultCvUrl}
                alreadyApplied={job.alreadyApplied}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}