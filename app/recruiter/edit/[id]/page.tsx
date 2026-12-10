"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";

export default function EditInternshipPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("PENDING");
  const [rejectionReason, setRejectionReason] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    jobType: "Full-time",
    vacancy: 1,
    hours: "",
    salary: "",
    deadline: "",
    description: "",
    requirements: "",
  });

  useEffect(() => {
    fetch(`/api/internships/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setStatus(data.status);
          setRejectionReason(data.rejectionReason || null);
          setForm({
            title: data.title || "",
            jobType: data.jobType || "Full-time",
            vacancy: data.vacancy || 1,
            hours: data.hours || "",
            salary: data.salary || "",
            deadline: data.deadline
              ? new Date(data.deadline).toISOString().split("T")[0]
              : "",
            description: data.description || "",
            requirements: data.requirements || "",
          });
        }
      })
      .catch(() => setError("Failed to load internship details."))
      .finally(() => setFetching(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/internships/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          resubmit: status === "REJECTED",
        }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push("/recruiter");
        router.refresh();
      } else {
        setError(data.error || "Failed to update internship.");
      }
    } catch {
      setError("Network error while updating internship.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="max-w-3xl mx-auto px-4 py-8 text-slate-500">Loading...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-slate-800">
          {status === "REJECTED" ? "Edit & Resubmit Internship" : "Edit Internship"}
        </h1>
        <Link href="/recruiter" className="text-sm text-slate-600 hover:underline">
          ← Back to Dashboard
        </Link>
      </div>

      {status === "REJECTED" && rejectionReason && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-800">
          <p className="font-bold mb-1">Admin Rejection Comment:</p>
          <p>{rejectionReason}</p>
          <p className="text-xs text-red-600 mt-2">
            Update the fields below and save—your post will automatically be resubmitted to the Admin for approval.
          </p>
        </div>
      )}

      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
        {error && (
          <p className="text-red-600 bg-red-50 border border-red-200 p-3 rounded-lg mb-4 text-sm">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Job Title</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              type="text"
              required
              className="w-full px-4 py-2 border rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Job Type</label>
              <select
                value={form.jobType}
                onChange={(e) => setForm({ ...form, jobType: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg bg-white"
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Vacancy</label>
              <input
                value={form.vacancy}
                onChange={(e) => setForm({ ...form, vacancy: Number(e.target.value) })}
                type="number"
                min="1"
                required
                className="w-full px-4 py-2 border rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Duty Hours</label>
              <input
                value={form.hours}
                onChange={(e) => setForm({ ...form, hours: e.target.value })}
                type="text"
                placeholder="E.g., 9 AM - 5 PM"
                className="w-full px-4 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Salary (Optional)</label>
              <input
                value={form.salary}
                onChange={(e) => setForm({ ...form, salary: e.target.value })}
                type="text"
                placeholder="E.g., 15,000 BDT or Negotiable"
                className="w-full px-4 py-2 border rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Deadline</label>
            <input
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              type="date"
              required
              className="w-full px-4 py-2 border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
              rows={4}
              className="w-full px-4 py-2 border rounded-lg"
            ></textarea>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Requirements</label>
            <textarea
              value={form.requirements}
              onChange={(e) => setForm({ ...form, requirements: e.target.value })}
              required
              rows={3}
              className="w-full px-4 py-2 border rounded-lg"
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-2.5 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 font-semibold"
          >
            {loading
              ? "Saving..."
              : status === "REJECTED"
              ? "Save & Resubmit for Admin Approval"
              : "Update Internship"}
          </button>
        </form>
      </div>
    </div>
  );
}