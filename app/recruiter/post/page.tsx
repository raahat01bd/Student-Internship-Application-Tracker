"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PostInternship() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title"),
      description: formData.get("description"),
      requirements: formData.get("requirements"),
      deadline: formData.get("deadline"),
      jobType: formData.get("jobType"),
      hours: formData.get("hours"),
      salary: formData.get("salary") || "Negotiable",
      vacancy: Number(formData.get("vacancy")),
    };

    try {
      const res = await fetch("/api/internships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        router.push("/recruiter");
      } else {
        const errorData = await res.json();
        setError(errorData.error || "Something went wrong");
      }
    } catch (err) {
      setError("Failed to create internship");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-800 mb-6">Post New Internship</h1>
      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Job Title</label>
            <input name="title" type="text" required className="w-full px-4 py-2 border rounded-lg" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Job Type</label>
              <select name="jobType" className="w-full px-4 py-2 border rounded-lg bg-white">
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Vacancy</label>
              <input name="vacancy" type="number" min="1" defaultValue="1" required className="w-full px-4 py-2 border rounded-lg" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Duty Hours</label>
              <input name="hours" type="text" placeholder="E.g., 9 AM - 5 PM" className="w-full px-4 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Salary (Optional)</label>
              <input name="salary" type="text" placeholder="E.g., 15,000 BDT or Negotiable" className="w-full px-4 py-2 border rounded-lg" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Deadline</label>
            <input name="deadline" type="date" required className="w-full px-4 py-2 border rounded-lg" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea name="description" required rows={3} className="w-full px-4 py-2 border rounded-lg"></textarea>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Requirements</label>
            <textarea name="requirements" required rows={2} className="w-full px-4 py-2 border rounded-lg"></textarea>
          </div>
          
          <button type="submit" disabled={loading} className="w-full bg-indigo-600 text-white py-2.5 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50">
            {loading ? "Posting..." : "Post Internship"}
          </button>
        </form>
      </div>
    </div>
  );
}