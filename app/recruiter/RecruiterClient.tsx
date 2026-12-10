"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import RecruiterActions from "./RecruiterActions";

export interface RecruiterAppItem {
  id: string;
  status: string;
  cvUrl: string;
  createdAt: string;
  interviewDate: string | null;
  interviewDetails: string | null;
  studentName: string;
  studentEmail: string;
  internshipId: string;
  internshipTitle: string;
}

export interface RecruiterPostItem {
  id: string;
  title: string;
  description: string;
  requirements: string;
  createdAt: string;
  deadline: string;
  status: string;
  jobType: string;
  hours: string | null;
  salary: string | null;
  vacancy: number;
  rejectionReason: string | null;
  isClosingSoon: boolean;
  applicantsCount: number;
  shortlistedCount: number;
  interviewCount: number;
  selectedCount: number;
}

type ActiveTab =
  | "NONE"
  | "POSTS"
  | "CLOSING_SOON"
  | "APPLICANTS"
  | "SHORTLISTED"
  | "INTERVIEW"
  | "SELECTED";

const BADGE_CLASS: Record<string, string> = {
  APPLIED: "bg-blue-100 text-blue-700",
  SHORTLISTED: "bg-amber-100 text-amber-700",
  INTERVIEW: "bg-purple-100 text-purple-700",
  SELECTED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
  APPROVED: "bg-green-100 text-green-700",
  PENDING: "bg-yellow-100 text-yellow-700",
};

export default function RecruiterClient({
  internships,
  applications,
}: {
  internships: RecruiterPostItem[];
  applications: RecruiterAppItem[];
}) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("NONE");
  const [search, setSearch] = useState("");

  const closingSoonCount = useMemo(
    () => internships.filter((i) => i.isClosingSoon).length,
    [internships]
  );
  const shortlistedTotal = useMemo(
    () => applications.filter((a) => a.status === "SHORTLISTED").length,
    [applications]
  );
  const interviewTotal = useMemo(
    () => applications.filter((a) => a.status === "INTERVIEW").length,
    [applications]
  );
  const selectedTotal = useMemo(
    () => applications.filter((a) => a.status === "SELECTED").length,
    [applications]
  );

  const cards: {
    key: Exclude<ActiveTab, "NONE">;
    label: string;
    value: number;
    color: string;
  }[] = [
    { key: "POSTS", label: "Total Posts", value: internships.length, color: "text-slate-800" },
    { key: "CLOSING_SOON", label: "Deadline ≤ 7 Days", value: closingSoonCount, color: "text-orange-600" },
    { key: "APPLICANTS", label: "Total Applicants", value: applications.length, color: "text-indigo-600" },
    { key: "SHORTLISTED", label: "Shortlisted", value: shortlistedTotal, color: "text-amber-500" },
    { key: "INTERVIEW", label: "Interview Calls", value: interviewTotal, color: "text-purple-600" },
    { key: "SELECTED", label: "Selected", value: selectedTotal, color: "text-emerald-600" },
  ];

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((a) => {
      const matchTab =
        activeTab === "APPLICANTS" ||
        (activeTab === "SHORTLISTED" && a.status === "SHORTLISTED") ||
        (activeTab === "INTERVIEW" && a.status === "INTERVIEW") ||
        (activeTab === "SELECTED" && a.status === "SELECTED");
      const matchQ =
        !q ||
        a.studentName.toLowerCase().includes(q) ||
        a.studentEmail.toLowerCase().includes(q) ||
        a.internshipTitle.toLowerCase().includes(q);
      return matchTab && matchQ;
    });
  }, [applications, activeTab, search]);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return internships.filter((p) => {
      const matchTab =
        activeTab === "POSTS" ||
        (activeTab === "CLOSING_SOON" && p.isClosingSoon);
      const matchQ = !q || p.title.toLowerCase().includes(q);
      return matchTab && matchQ;
    });
  }, [internships, activeTab, search]);

  return (
    <div className="space-y-8">
      {/* Clickable Hiring Pipeline Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {cards.map((card) => {
          const isSelected = activeTab === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => setActiveTab(isSelected ? "NONE" : card.key)}
              className={`text-left bg-white p-5 rounded-xl border shadow-sm transition hover:shadow-md ${
                isSelected
                  ? "border-indigo-600 ring-2 ring-indigo-500/20"
                  : "border-slate-200 hover:border-indigo-300"
              }`}
            >
              <p className="text-xs font-semibold text-slate-500 uppercase">{card.label}</p>
              <p className={`text-3xl font-bold mt-1 ${card.color}`}>{card.value}</p>
              <p className="text-[11px] text-indigo-600 mt-1 font-medium">
                {isSelected ? "Hide details ↑" : "Click to view →"}
              </p>
            </button>
          );
        })}
      </div>

      {/* Clickable Details Table */}
      {activeTab !== "NONE" && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-slate-800">
                {cards.find((c) => c.key === activeTab)?.label} — Details
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab("NONE")}
                className="text-xs text-slate-500 hover:text-slate-800 underline"
              >
                Close
              </button>
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, email, or post..."
              className="px-3.5 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none sm:w-64"
            />
          </div>

          <div className="overflow-x-auto">
            {activeTab === "POSTS" || activeTab === "CLOSING_SOON" ? (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="px-5 py-3 font-semibold">Post Title</th>
                    <th className="px-5 py-3 font-semibold">Posted Date</th>
                    <th className="px-5 py-3 font-semibold">Deadline</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Applicants</th>
                    <th className="px-5 py-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPosts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500">
                        No posts found.
                      </td>
                    </tr>
                  ) : (
                    filteredPosts.map((post) => (
                      <tr key={post.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3.5 font-semibold text-slate-800">{post.title}</td>
                        <td className="px-5 py-3.5 text-slate-500">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-3.5 text-red-600 font-medium">
                          {new Date(post.deadline).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              BADGE_CLASS[post.status] || "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {post.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-xs font-semibold text-slate-700">
                          {post.applicantsCount} Applied • {post.selectedCount} Selected
                        </td>
                        <td className="px-5 py-3.5">
                          <Link
                            href={`/recruiter/applicants/${post.id}`}
                            className="text-indigo-600 font-semibold hover:underline text-xs"
                          >
                            Manage Applicants →
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="px-5 py-3 font-semibold">Student</th>
                    <th className="px-5 py-3 font-semibold">Applied Post</th>
                    <th className="px-5 py-3 font-semibold">Applied Date</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">CV / Interview</th>
                    <th className="px-5 py-3 font-semibold">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredApps.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500">
                        No applicants found.
                      </td>
                    </tr>
                  ) : (
                    filteredApps.map((app) => (
                      <tr key={app.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-800">{app.studentName}</p>
                          <p className="text-xs text-slate-500">{app.studentEmail}</p>
                        </td>
                        <td className="px-5 py-3.5 font-medium text-slate-800">
                          {app.internshipTitle}
                        </td>
                        <td className="px-5 py-3.5 text-slate-500">
                          {new Date(app.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              BADGE_CLASS[app.status] || "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {app.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-xs space-y-1">
                          <a
                            href={app.cvUrl}
                            download="CV.pdf"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 font-semibold hover:underline block"
                          >
                            View CV
                          </a>
                          {app.interviewDate && (
                            <p className="text-purple-700">
                              📅 {new Date(app.interviewDate).toLocaleString()}
                            </p>
                          )}
                          {app.interviewDetails && (
                            <p className="text-slate-600">{app.interviewDetails}</p>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <Link
                            href={`/recruiter/applicants/${app.internshipId}`}
                            className="text-indigo-600 font-semibold hover:underline text-xs"
                          >
                            Update Status →
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* My Internship Posts */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800">My Internship Posts</h2>
        </div>
        <div className="divide-y divide-slate-200">
          {internships.length === 0 ? (
            <p className="p-8 text-center text-slate-500">
              No internships posted yet. Click &ldquo;+ Post New Internship&rdquo; to get started.
            </p>
          ) : (
            internships.map((internship) => (
              <div
                key={internship.id}
                className="p-6 flex flex-col md:flex-row justify-between items-start gap-4 hover:bg-slate-50 transition"
              >
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-800">{internship.title}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500 mt-1.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        internship.status === "APPROVED"
                          ? "bg-green-100 text-green-700"
                          : internship.status === "PENDING"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {internship.status}
                    </span>
                    <span>{internship.jobType}</span>
                    <span>{internship.vacancy} Vacancy</span>
                    <span>Posted: {new Date(internship.createdAt).toLocaleDateString()}</span>
                    <span>Deadline: {new Date(internship.deadline).toLocaleDateString()}</span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700">
                      Applied: {internship.applicantsCount}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-700">
                      Shortlisted: {internship.shortlistedCount}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-purple-50 text-purple-700">
                      Interview: {internship.interviewCount}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700">
                      Selected: {internship.selectedCount}
                    </span>
                  </div>

                  {internship.status === "REJECTED" && internship.rejectionReason && (
                    <p className="mt-3 text-sm text-red-700 bg-red-50 p-3 rounded-lg border border-red-200">
                      <strong>Admin Note:</strong> {internship.rejectionReason}
                    </p>
                  )}
                </div>

                <RecruiterActions
                  internship={{
                    id: internship.id,
                    title: internship.title,
                    description: internship.description,
                    requirements: internship.requirements,
                    deadline: internship.deadline,
                    status: internship.status,
                    jobType: internship.jobType,
                    hours: internship.hours,
                    salary: internship.salary,
                    vacancy: internship.vacancy,
                    rejectionReason: internship.rejectionReason,
                    applicantsCount: internship.applicantsCount,
                  }}
                />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}