"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";

interface PlatformStats {
  students: number;
  companies: number;
  internships: number;
  approvedPosts: number;
  closingSoon: number;
  applications: number;
  shortlisted: number;
  interview: number;
  selected: number;
}

interface StudentRow {
  id: string;
  name: string;
  email: string;
  education: string | null;
  skills: string | null;
  applicationsCount: number;
}

interface CompanyRow {
  id: string;
  recruiterName: string;
  email: string;
  companyName: string;
  website: string | null;
  postsCount: number;
}

interface InternshipRow {
  id: string;
  title: string;
  companyName: string;
  status: string;
  createdAt: string;
  deadline: string;
  isClosingSoon: boolean;
  applicantsCount: number;
  selectedCount: number;
}

interface ApplicationRow {
  id: string;
  status: string;
  createdAt: string;
  cvUrl: string;
  interviewDate: string | null;
  interviewDetails: string | null;
  studentName: string;
  studentEmail: string;
  internshipTitle: string;
  companyName: string;
}

type ActiveTab =
  | "APPLICATIONS"
  | "SHORTLISTED"
  | "INTERVIEW"
  | "SELECTED"
  | "POSTS"
  | "APPROVED"
  | "CLOSING_SOON"
  | "STUDENTS"
  | "COMPANIES";

const BADGE_CLASS: Record<string, string> = {
  APPLIED: "bg-blue-100 text-blue-700",
  SHORTLISTED: "bg-amber-100 text-amber-700",
  INTERVIEW: "bg-purple-100 text-purple-700",
  SELECTED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
  APPROVED: "bg-emerald-100 text-emerald-700",
  PENDING: "bg-amber-100 text-amber-700",
};

export default function AdminProfile() {
  const { status, update } = useSession();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [details, setDetails] = useState<{
    students: StudentRow[];
    companies: CompanyRow[];
    internships: InternshipRow[];
    applications: ApplicationRow[];
  } | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("APPLICATIONS");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/profile/admin", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.adminName) setName(data.adminName);
        if (data?.stats) setStats(data.stats);
        if (data?.details) setDetails(data.details);
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    const res = await fetch("/api/profile/admin", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (res.ok) {
      await update({ user: { name } });
      setMessage("Profile updated successfully!");
    } else {
      setMessage("Failed to update profile.");
    }
    setLoading(false);
  };

  const filteredApps = useMemo(() => {
    if (!details) return [];
    const q = search.trim().toLowerCase();
    return details.applications.filter((a) => {
      const matchTab =
        activeTab === "APPLICATIONS" ||
        (activeTab === "SHORTLISTED" && a.status === "SHORTLISTED") ||
        (activeTab === "INTERVIEW" && a.status === "INTERVIEW") ||
        (activeTab === "SELECTED" && a.status === "SELECTED");
      const matchQ =
        !q ||
        a.studentName.toLowerCase().includes(q) ||
        a.studentEmail.toLowerCase().includes(q) ||
        a.internshipTitle.toLowerCase().includes(q) ||
        a.companyName.toLowerCase().includes(q);
      return matchTab && matchQ;
    });
  }, [details, activeTab, search]);

  const filteredPosts = useMemo(() => {
    if (!details) return [];
    const q = search.trim().toLowerCase();
    return details.internships.filter((p) => {
      const matchTab =
        activeTab === "POSTS" ||
        (activeTab === "APPROVED" && p.status === "APPROVED") ||
        (activeTab === "CLOSING_SOON" && p.isClosingSoon);
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.companyName.toLowerCase().includes(q);
      return matchTab && matchQ;
    });
  }, [details, activeTab, search]);

  const filteredStudents = useMemo(() => {
    if (!details) return [];
    const q = search.trim().toLowerCase();
    return details.students.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
    );
  }, [details, search]);

  const filteredCompanies = useMemo(() => {
    if (!details) return [];
    const q = search.trim().toLowerCase();
    return details.companies.filter(
      (c) =>
        !q ||
        c.companyName.toLowerCase().includes(q) ||
        c.recruiterName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [details, search]);

  if (status === "loading") return <div className="p-8 text-slate-500">Loading...</div>;

  const cards: { key: ActiveTab; label: string; value: number; color: string }[] = stats
    ? [
        { key: "POSTS", label: "Total Posts", value: stats.internships, color: "text-slate-800" },
        { key: "APPROVED", label: "Approved Posts", value: stats.approvedPosts, color: "text-emerald-600" },
        { key: "CLOSING_SOON", label: "Deadline ≤ 7 Days", value: stats.closingSoon, color: "text-orange-600" },
        { key: "APPLICATIONS", label: "Total Applied", value: stats.applications, color: "text-indigo-600" },
        { key: "SHORTLISTED", label: "Shortlisted", value: stats.shortlisted, color: "text-amber-500" },
        { key: "INTERVIEW", label: "Interview Calls", value: stats.interview, color: "text-purple-600" },
        { key: "SELECTED", label: "Job Confirmed", value: stats.selected, color: "text-emerald-700" },
        { key: "STUDENTS", label: "Students", value: stats.students, color: "text-blue-600" },
        { key: "COMPANIES", label: "Companies", value: stats.companies, color: "text-violet-600" },
      ]
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">Career Office / Admin Overview &amp; Profile</h1>
        <p className="text-slate-500 mt-1">
          Click any number card below to inspect full student, company, post, and hiring details.
        </p>
      </div>

      {/* Clickable KPI Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {cards.map((card) => {
            const active = activeTab === card.key;
            return (
              <button
                key={card.key}
                type="button"
                onClick={() => setActiveTab(card.key)}
                className={`text-left bg-white p-4 rounded-xl border shadow-sm transition hover:shadow-md ${
                  active
                    ? "border-indigo-600 ring-2 ring-indigo-500/20"
                    : "border-slate-200 hover:border-indigo-300"
                }`}
              >
                <p className="text-xs font-semibold text-slate-500 uppercase">{card.label}</p>
                <p className={`text-2xl font-bold mt-1 ${card.color}`}>{card.value}</p>
                <p className="text-[11px] text-indigo-600 mt-1 font-medium">
                  {active ? "Viewing details ↓" : "Click to view →"}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Interactive Details Panel */}
      {details && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <h2 className="text-lg font-bold text-slate-800">
              {cards.find((c) => c.key === activeTab)?.label} — Full Details
            </h2>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, post, or company..."
              className="px-3.5 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none sm:w-72"
            />
          </div>

          <div className="overflow-x-auto">
            {(activeTab === "APPLICATIONS" ||
              activeTab === "SHORTLISTED" ||
              activeTab === "INTERVIEW" ||
              activeTab === "SELECTED") && (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="px-5 py-3 font-semibold">Student</th>
                    <th className="px-5 py-3 font-semibold">Internship Post</th>
                    <th className="px-5 py-3 font-semibold">Company</th>
                    <th className="px-5 py-3 font-semibold">Applied Date</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">CV / Interview</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredApps.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500">
                        No records found.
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
                        <td className="px-5 py-3.5 text-indigo-600 font-medium">
                          {app.companyName}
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
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}

            {(activeTab === "POSTS" ||
              activeTab === "APPROVED" ||
              activeTab === "CLOSING_SOON") && (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="px-5 py-3 font-semibold">Internship Title</th>
                    <th className="px-5 py-3 font-semibold">Company</th>
                    <th className="px-5 py-3 font-semibold">Post Date</th>
                    <th className="px-5 py-3 font-semibold">Deadline</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Applied / Selected</th>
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
                        <td className="px-5 py-3.5 text-indigo-600 font-medium">{post.companyName}</td>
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
                          {post.applicantsCount} Applied / {post.selectedCount} Selected
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}

            {activeTab === "STUDENTS" && (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="px-5 py-3 font-semibold">Name</th>
                    <th className="px-5 py-3 font-semibold">Email</th>
                    <th className="px-5 py-3 font-semibold">Education</th>
                    <th className="px-5 py-3 font-semibold">Skills</th>
                    <th className="px-5 py-3 font-semibold">Applications</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5 font-semibold text-slate-800">{s.name}</td>
                      <td className="px-5 py-3.5 text-slate-600">{s.email}</td>
                      <td className="px-5 py-3.5 text-slate-600">{s.education || "—"}</td>
                      <td className="px-5 py-3.5 text-slate-600">{s.skills || "—"}</td>
                      <td className="px-5 py-3.5 font-semibold text-indigo-600">
                        {s.applicationsCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === "COMPANIES" && (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="px-5 py-3 font-semibold">Company Name</th>
                    <th className="px-5 py-3 font-semibold">Recruiter</th>
                    <th className="px-5 py-3 font-semibold">Email</th>
                    <th className="px-5 py-3 font-semibold">Website</th>
                    <th className="px-5 py-3 font-semibold">Job Posts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCompanies.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5 font-semibold text-slate-800">{c.companyName}</td>
                      <td className="px-5 py-3.5 text-slate-600">{c.recruiterName}</td>
                      <td className="px-5 py-3.5 text-slate-600">{c.email}</td>
                      <td className="px-5 py-3.5 text-indigo-600">
                        {c.website ? (
                          <a href={c.website} target="_blank" rel="noopener noreferrer" className="underline">
                            {c.website}
                          </a>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-purple-600">{c.postsCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {message && (
        <p className="text-emerald-700 bg-emerald-50 border border-emerald-200 p-3 rounded-lg text-sm font-medium">
          {message}
        </p>
      )}

      <form onSubmit={handleSave} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 max-w-2xl">
        <h2 className="text-lg font-bold text-slate-800 mb-4">Admin Account Settings</h2>
        <div className="mb-4">
          <label className="block text-sm font-semibold mb-1">Full Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 font-medium"
        >
          {loading ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}