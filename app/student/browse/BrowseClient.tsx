"use client";

import { useState, useMemo } from "react";
import ApplyButton from "./ApplyButton";
import BookmarkButton from "./BookmarkButton";

export interface BrowseInternshipItem {
  id: string;
  title: string;
  description: string;
  requirements: string;
  createdAt: string;
  deadline: string;
  isClosingSoon: boolean;
  jobType: string;
  hours: string | null;
  salary: string | null;
  vacancy: number;
  company: {
    name: string;
    description: string | null;
    website: string | null;
    logoUrl: string | null;
  };
  isBookmarked: boolean;
  alreadyApplied: boolean;
}

export default function BrowseClient({
  internships,
  defaultCvUrl,
  initialClosingSoon = false,
}: {
  internships: BrowseInternshipItem[];
  defaultCvUrl: string | null;
  initialClosingSoon?: boolean;
}) {
  const [search, setSearch] = useState("");
  const [jobType, setJobType] = useState("ALL");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [closingSoonOnly, setClosingSoonOnly] = useState(initialClosingSoon);
  const [selected, setSelected] = useState<BrowseInternshipItem | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(
    () => new Set(internships.filter((i) => i.isBookmarked).map((i) => i.id))
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return internships.filter((item) => {
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.company.name.toLowerCase().includes(q) ||
        item.requirements.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      const matchesType = jobType === "ALL" || item.jobType === jobType;
      const matchesBookmark = !bookmarkedOnly || bookmarkedIds.has(item.id);
      const matchesClosing = !closingSoonOnly || item.isClosingSoon;
      return matchesQuery && matchesType && matchesBookmark && matchesClosing;
    });
  }, [internships, search, jobType, bookmarkedOnly, closingSoonOnly, bookmarkedIds]);

  return (
    <div>
      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <div className="flex-1 relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by role, company, or skill..."
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
          />
          <svg
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        <select
          value={jobType}
          onChange={(e) => setJobType(e.target.value)}
          className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
        >
          <option value="ALL">All Job Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
        </select>

        <button
          type="button"
          onClick={() => setClosingSoonOnly(!closingSoonOnly)}
          className={`px-4 py-2.5 rounded-lg text-sm font-medium border transition ${
            closingSoonOnly
              ? "bg-orange-600 text-white border-orange-600"
              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
          }`}
        >
          ⏰ Closing ≤ 7 Days
        </button>

        <button
          type="button"
          onClick={() => setBookmarkedOnly(!bookmarkedOnly)}
          className={`px-4 py-2.5 rounded-lg text-sm font-medium border transition ${
            bookmarkedOnly
              ? "bg-indigo-600 text-white border-indigo-600"
              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
          }`}
        >
          {bookmarkedOnly ? "★ Bookmarked" : "☆ Bookmarked Only"}
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white p-12 rounded-xl border border-slate-200 text-center text-slate-500">
          No internships match your search criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((internship) => (
            <div
              key={internship.id}
              className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col hover:shadow-md transition"
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">{internship.title}</h2>
                  <p className="text-sm text-indigo-600 font-medium mt-0.5">{internship.company.name}</p>
                </div>
                <BookmarkButton
                  internshipId={internship.id}
                  initialBookmarked={bookmarkedIds.has(internship.id)}
                  onToggle={(isNowBookmarked) => {
                    setBookmarkedIds((prev) => {
                      const next = new Set(prev);
                      if (isNowBookmarked) next.add(internship.id);
                      else next.delete(internship.id);
                      return next;
                    });
                  }}
                />
              </div>

              <div className="flex flex-wrap gap-2 my-3">
                <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                  {internship.jobType}
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 font-medium">
                  {internship.salary || "Negotiable"}
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                  {internship.vacancy} Vacancy
                </span>
              </div>

              <div className="text-sm text-slate-600 mb-4 flex-grow">
                <p className="line-clamp-3 mb-2">{internship.description}</p>
                <p className="font-semibold text-slate-700 text-xs uppercase tracking-wide">Requirements:</p>
                <p className="line-clamp-2 text-slate-600">{internship.requirements}</p>
              </div>

              <div className="mt-auto pt-3 border-t border-slate-100">
                <div className="flex justify-between items-center text-xs text-slate-500 mb-3">
                  <span>Posted: {new Date(internship.createdAt).toLocaleDateString()}</span>
                  <span>
                    Deadline:{" "}
                    <span className="font-semibold text-red-500">
                      {new Date(internship.deadline).toLocaleDateString()}
                    </span>
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelected(internship)}
                    className="px-3 py-2 text-sm border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition font-medium"
                  >
                    Details
                  </button>
                  <div className="flex-1">
                    <ApplyButton
                      internshipId={internship.id}
                      internshipTitle={internship.title}
                      defaultCvUrl={defaultCvUrl}
                      alreadyApplied={internship.alreadyApplied}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">{selected.title}</h2>
                <p className="text-indigo-600 font-semibold">{selected.company.name}</p>
                {selected.company.website && (
                  <a
                    href={selected.company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-slate-500 underline"
                  >
                    {selected.company.website}
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-slate-400 hover:text-slate-700 text-xl font-bold px-2"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-slate-50 p-4 rounded-xl mb-5 text-sm">
              <div>
                <p className="text-xs text-slate-500">Job Type</p>
                <p className="font-semibold text-slate-800">{selected.jobType}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Salary</p>
                <p className="font-semibold text-slate-800">{selected.salary || "Negotiable"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Vacancy</p>
                <p className="font-semibold text-slate-800">{selected.vacancy}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Posted Date</p>
                <p className="font-semibold text-slate-800">
                  {new Date(selected.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Deadline</p>
                <p className="font-semibold text-red-600">
                  {new Date(selected.deadline).toLocaleDateString()}
                </p>
              </div>
              {selected.hours && (
                <div className="col-span-2">
                  <p className="text-xs text-slate-500">Duty Hours</p>
                  <p className="font-semibold text-slate-800">{selected.hours}</p>
                </div>
              )}
            </div>

            <div className="space-y-4 text-sm text-slate-700 mb-6">
              <div>
                <h4 className="font-bold text-slate-800 mb-1">Description</h4>
                <p className="whitespace-pre-line">{selected.description}</p>
              </div>
              <div>
                <h4 className="font-bold text-slate-800 mb-1">Requirements</h4>
                <p className="whitespace-pre-line">{selected.requirements}</p>
              </div>
              {selected.company.description && (
                <div>
                  <h4 className="font-bold text-slate-800 mb-1">About Company</h4>
                  <p className="whitespace-pre-line">{selected.company.description}</p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm hover:bg-slate-50"
              >
                Close
              </button>
              <div className="w-44">
                <ApplyButton
                  internshipId={selected.id}
                  internshipTitle={selected.title}
                  defaultCvUrl={defaultCvUrl}
                  alreadyApplied={selected.alreadyApplied}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}