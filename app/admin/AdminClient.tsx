"use client";

import { useState, useMemo } from "react";
import AdminActions from "./AdminActions";

export interface AdminInternshipItem {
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
  isRunning: boolean;
  isClosingSoon: boolean;
  isExpired: boolean;
  applicantsCount: number;
  shortlistedCount: number;
  interviewCount: number;
  selectedCount: number;
  company: {
    name: string;
    website: string | null;
  };
}

export interface AdminStudentItem {
  id: string;
  name: string;
  email: string;
  image: string | null;
  bio: string | null;
  education: string | null;
  experience: string | null;
  skills: string | null;
  defaultCvUrl: string | null;
  applicationsCount: number;
}

export interface AdminCompanyItem {
  id: string;
  recruiterName: string;
  email: string;
  companyName: string;
  description: string | null;
  website: string | null;
  logoUrl: string | null;
  postsCount: number;
}

export interface AdminApplicationItem {
  id: string;
  status: string;
  cvUrl: string;
  createdAt: string;
  interviewDate: string | null;
  interviewDetails: string | null;
  studentName: string;
  studentEmail: string;
  internshipTitle: string;
  companyName: string;
}

type ActiveSection =
  | "ALL_POSTS"
  | "STUDENTS"
  | "COMPANIES"
  | "RUNNING_JOBS"
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "APPLICATIONS";

const APP_BADGE: Record<string, string> = {
  APPLIED: "bg-blue-100 text-blue-700",
  SHORTLISTED: "bg-amber-100 text-amber-700",
  INTERVIEW: "bg-purple-100 text-purple-700",
  SELECTED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
};

export default function AdminClient({
  internships,
  students,
  companies,
  applications,
}: {
  internships: AdminInternshipItem[];
  students: AdminStudentItem[];
  companies: AdminCompanyItem[];
  applications: AdminApplicationItem[];
}) {
  const [section, setSection] = useState<ActiveSection>("ALL_POSTS");
  const [runningFilter, setRunningFilter] = useState<"RUNNING" | "CLOSING_7D" | "EXPIRED">("RUNNING");
  const [appStatusFilter, setAppStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  const pendingCount = useMemo(
    () => internships.filter((i) => i.status === "PENDING").length,
    [internships]
  );
  const approvedCount = useMemo(
    () => internships.filter((i) => i.status === "APPROVED").length,
    [internships]
  );
  const rejectedCount = useMemo(
    () => internships.filter((i) => i.status === "REJECTED").length,
    [internships]
  );
  const runningCount = useMemo(
    () => internships.filter((i) => i.isRunning).length,
    [internships]
  );
  const closingSoonCount = useMemo(
    () => internships.filter((i) => i.isClosingSoon).length,
    [internships]
  );
  const expiredCount = useMemo(
    () => internships.filter((i) => i.isExpired).length,
    [internships]
  );

  const filteredInternships = useMemo(() => {
    const q = search.trim().toLowerCase();
    return internships.filter((item) => {
      let matchesSection = true;
      if (section === "PENDING") matchesSection = item.status === "PENDING";
      else if (section === "APPROVED") matchesSection = item.status === "APPROVED";
      else if (section === "REJECTED") matchesSection = item.status === "REJECTED";
      else if (section === "RUNNING_JOBS") {
        if (runningFilter === "RUNNING") matchesSection = item.isRunning;
        else if (runningFilter === "CLOSING_7D") matchesSection = item.isClosingSoon;
        else matchesSection = item.isExpired;
      }

      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.company.name.toLowerCase().includes(q);
      return matchesSection && matchesQuery;
    });
  }, [internships, section, runningFilter, search]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.skills || "").toLowerCase().includes(q) ||
        (s.education || "").toLowerCase().includes(q)
    );
  }, [students, search]);

  const filteredCompanies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return companies.filter(
      (c) =>
        !q ||
        c.companyName.toLowerCase().includes(q) ||
        c.recruiterName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [companies, search]);

  const filteredApplications = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((a) => {
      const matchesStatus = appStatusFilter === "ALL" || a.status === appStatusFilter;
      const matchesQuery =
        !q ||
        a.studentName.toLowerCase().includes(q) ||
        a.studentEmail.toLowerCase().includes(q) ||
        a.internshipTitle.toLowerCase().includes(q) ||
        a.companyName.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [applications, appStatusFilter, search]);

  const kpiCards: {
    key: ActiveSection;
    label: string;
    value: number;
    border: string;
    text: string;
  }[] = [
    { key: "STUDENTS", label: "Students", value: students.length, border: "border-l-blue-500", text: "text-blue-600" },
    { key: "COMPANIES", label: "Companies", value: companies.length, border: "border-l-purple-500", text: "text-purple-600" },
    { key: "RUNNING_JOBS", label: "All Running Jobs", value: runningCount, border: "border-l-cyan-500", text: "text-cyan-600" },
    { key: "PENDING", label: "Pending", value: pendingCount, border: "border-l-amber-500", text: "text-amber-500" },
    { key: "APPROVED", label: "Approved", value: approvedCount, border: "border-l-emerald-500", text: "text-emerald-600" },
    { key: "REJECTED", label: "Rejected", value: rejectedCount, border: "border-l-rose-500", text: "text-rose-500" },
    { key: "APPLICATIONS", label: "Applications", value: applications.length, border: "border-l-indigo-500", text: "text-indigo-600" },
  ];

  const isPostView =
    section === "ALL_POSTS" ||
    section === "RUNNING_JOBS" ||
    section === "PENDING" ||
    section === "APPROVED" ||
    section === "REJECTED";

  return (
    <div className="space-y-8">
      {/* 7 Dynamic Clickable KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3.5">
        {kpiCards.map((card) => {
          const active = section === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => {
                setSection(card.key);
                setSearch("");
              }}
              className={`text-left bg-white p-4 rounded-xl shadow-sm border border-l-4 ${card.border} transition hover:shadow-md ${
                active
                  ? "border-indigo-500 ring-2 ring-indigo-500/20"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <h3 className="text-slate-500 text-[11px] font-semibold uppercase">{card.label}</h3>
              <p className={`text-2xl font-bold mt-1.5 ${card.text}`}>{card.value}</p>
              <p className="text-[11px] text-indigo-600 mt-1 font-medium">
                {active ? "Active ↓" : "View →"}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Dynamic Content Panel */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex flex-col lg:flex-row justify-between gap-3 lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {isPostView && (
              <>
                <button
                  type="button"
                  onClick={() => setSection("ALL_POSTS")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    section === "ALL_POSTS"
                      ? "bg-indigo-600 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  ALL POSTS ({internships.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSection("RUNNING_JOBS")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    section === "RUNNING_JOBS"
                      ? "bg-cyan-600 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  RUNNING JOBS ({runningCount})
                </button>
                <button
                  type="button"
                  onClick={() => setSection("PENDING")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    section === "PENDING"
                      ? "bg-amber-500 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  PENDING ({pendingCount})
                </button>
                <button
                  type="button"
                  onClick={() => setSection("APPROVED")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    section === "APPROVED"
                      ? "bg-emerald-600 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  APPROVED ({approvedCount})
                </button>
                <button
                  type="button"
                  onClick={() => setSection("REJECTED")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    section === "REJECTED"
                      ? "bg-rose-600 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  REJECTED ({rejectedCount})
                </button>
              </>
            )}

            {section === "STUDENTS" && (
              <h2 className="text-base font-bold text-slate-800">
                Registered Students ({students.length})
              </h2>
            )}

            {section === "COMPANIES" && (
              <h2 className="text-base font-bold text-slate-800">
                Registered Companies ({companies.length})
              </h2>
            )}

            {section === "APPLICATIONS" && (
              <div className="flex flex-wrap gap-2">
                {["ALL", "APPLIED", "SHORTLISTED", "INTERVIEW", "SELECTED", "REJECTED"].map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setAppStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        appStatusFilter === st
                          ? "bg-indigo-600 text-white"
                          : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            )}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              section === "STUDENTS"
                ? "Search student name, email, skills..."
                : section === "COMPANIES"
                ? "Search company or recruiter..."
                : section === "APPLICATIONS"
                ? "Search student, post, or company..."
                : "Search post or company..."
            }
            className="px-3.5 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none lg:w-72"
          />
        </div>

        {/* Sub-tabs inside ALL RUNNING JOBS: Running / <= 7 Days / Expired */}
        {section === "RUNNING_JOBS" && (
          <div className="px-6 py-3 bg-cyan-50/60 border-b border-cyan-100 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRunningFilter("RUNNING")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                runningFilter === "RUNNING"
                  ? "bg-cyan-600 text-white"
                  : "bg-white text-cyan-800 border border-cyan-200"
              }`}
            >
              🟢 Running ({runningCount})
            </button>
            <button
              type="button"
              onClick={() => setRunningFilter("CLOSING_7D")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                runningFilter === "CLOSING_7D"
                  ? "bg-orange-600 text-white"
                  : "bg-white text-orange-700 border border-orange-200"
              }`}
            >
              ⏰ Deadline ≤ 7 Days ({closingSoonCount})
            </button>
            <button
              type="button"
              onClick={() => setRunningFilter("EXPIRED")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                runningFilter === "EXPIRED"
                  ? "bg-slate-700 text-white"
                  : "bg-white text-slate-700 border border-slate-300"
              }`}
            >
              ⌛ Expired ({expiredCount})
            </button>
          </div>
        )}

        {/* VIEW 1: STUDENTS LIST */}
        {section === "STUDENTS" && (
          <div className="divide-y divide-slate-200">
            {filteredStudents.length === 0 ? (
              <p className="p-8 text-center text-slate-500">No students found.</p>
            ) : (
              filteredStudents.map((s) => (
                <div key={s.id} className="p-5 flex flex-col sm:flex-row justify-between gap-4 hover:bg-slate-50">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg overflow-hidden shrink-0">
                      {s.image ? (
                        <img src={s.image} alt={s.name} className="w-full h-full object-cover" />
                      ) : (
                        s.name.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-bold text-slate-800">{s.name}</h3>
                      <p className="text-xs text-slate-500">{s.email}</p>
                      {s.education && (
                        <p className="text-xs text-slate-700">
                          <strong>Education:</strong> {s.education}
                        </p>
                      )}
                      {s.skills && (
                        <p className="text-xs text-slate-700">
                          <strong>Skills:</strong> {s.skills}
                        </p>
                      )}
                      {s.experience && (
                        <p className="text-xs text-slate-600">
                          <strong>Experience:</strong> {s.experience}
                        </p>
                      )}
                      {s.bio && <p className="text-xs text-slate-500">{s.bio}</p>}
                    </div>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
                      {s.applicationsCount} Applications
                    </span>
                    {s.defaultCvUrl && (
                      <a
                        href={s.defaultCvUrl}
                        download="CV.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-indigo-600 font-semibold hover:underline"
                      >
                        View Profile CV
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* VIEW 2: COMPANIES LIST */}
        {section === "COMPANIES" && (
          <div className="divide-y divide-slate-200">
            {filteredCompanies.length === 0 ? (
              <p className="p-8 text-center text-slate-500">No companies found.</p>
            ) : (
              filteredCompanies.map((c) => (
                <div key={c.id} className="p-5 flex flex-col sm:flex-row justify-between gap-4 hover:bg-slate-50">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-lg overflow-hidden shrink-0">
                      {c.logoUrl ? (
                        <img src={c.logoUrl} alt={c.companyName} className="w-full h-full object-contain" />
                      ) : (
                        c.companyName.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-bold text-slate-800">{c.companyName}</h3>
                      <p className="text-xs text-slate-600">
                        Recruiter: <strong>{c.recruiterName}</strong> ({c.email})
                      </p>
                      {c.website && (
                        <a
                          href={c.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-indigo-600 underline block"
                        >
                          {c.website}
                        </a>
                      )}
                      {c.description && (
                        <p className="text-xs text-slate-500 max-w-2xl">{c.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 self-start">
                    <span className="px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-bold">
                      {c.postsCount} Job Posts
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* VIEW 3: ALL APPLICATIONS LIST */}
        {section === "APPLICATIONS" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="px-5 py-3 font-semibold">Student</th>
                  <th className="px-5 py-3 font-semibold">Internship Post</th>
                  <th className="px-5 py-3 font-semibold">Company</th>
                  <th className="px-5 py-3 font-semibold">Applied On</th>
                  <th className="px-5 py-3 font-semibold">Current Status</th>
                  <th className="px-5 py-3 font-semibold">CV / Interview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredApplications.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">
                      No applications found.
                    </td>
                  </tr>
                ) : (
                  filteredApplications.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-800">{app.studentName}</p>
                        <p className="text-xs text-slate-500">{app.studentEmail}</p>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-800">
                        {app.internshipTitle}
                      </td>
                      <td className="px-5 py-3.5 text-indigo-600 font-medium">
                        {app.companyName}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">
                        {new Date(app.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            APP_BADGE[app.status] || "bg-slate-100 text-slate-700"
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
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* VIEW 4: INTERNSHIP POSTS (ALL, RUNNING/7D/EXPIRED, PENDING, APPROVED, REJECTED) */}
        {isPostView && (
          <div className="divide-y divide-slate-200">
            {filteredInternships.length === 0 ? (
              <p className="p-8 text-center text-slate-500">
                No internship posts found in this section.
              </p>
            ) : (
              filteredInternships.map((internship) => (
                <div
                  key={internship.id}
                  className="p-6 flex flex-col md:flex-row justify-between items-start gap-6"
                >
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-lg font-bold text-slate-800">{internship.title}</h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          internship.status === "APPROVED"
                            ? "bg-emerald-100 text-emerald-700"
                            : internship.status === "PENDING"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {internship.status}
                      </span>
                      {internship.isExpired && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-200 text-slate-700">
                          EXPIRED
                        </span>
                      )}
                      {internship.isClosingSoon && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-700">
                          CLOSING ≤ 7 DAYS
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-indigo-600 font-medium mt-0.5">
                      {internship.company.name}
                      {internship.company.website && (
                        <span className="text-slate-400 font-normal ml-2">
                          ({internship.company.website})
                        </span>
                      )}
                    </p>

                    <div className="mt-3 text-sm text-slate-600 grid grid-cols-2 sm:grid-cols-3 gap-2">
                      <p><strong>Type:</strong> {internship.jobType}</p>
                      <p><strong>Salary:</strong> {internship.salary || "Negotiable"}</p>
                      <p><strong>Vacancy:</strong> {internship.vacancy}</p>
                      <p><strong>Hours:</strong> {internship.hours || "Not specified"}</p>
                      <p><strong>Posted:</strong> {new Date(internship.createdAt).toLocaleDateString()}</p>
                      <p><strong>Deadline:</strong> {new Date(internship.deadline).toLocaleDateString()}</p>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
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
                        <strong>Rejection Comment:</strong> {internship.rejectionReason}
                      </p>
                    )}

                    <details className="mt-3 text-sm text-slate-600 cursor-pointer">
                      <summary className="font-semibold text-indigo-600">
                        View Full Description &amp; Requirements
                      </summary>
                      <div className="mt-2 p-4 bg-slate-50 rounded-lg border space-y-2">
                        <p><strong>Description:</strong> {internship.description}</p>
                        <p><strong>Requirements:</strong> {internship.requirements}</p>
                      </div>
                    </details>
                  </div>

                  <AdminActions
                    internshipId={internship.id}
                    currentStatus={internship.status}
                  />
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}