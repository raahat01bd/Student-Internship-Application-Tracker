"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RecruiterProfile() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [form, setForm] = useState({ name: "", description: "", website: "", logoUrl: "" });
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    fetch("/api/company")
      .then((res) => res.json())
      .then((data) => {
        if (data && !data.error) {
          setForm({
            name: data.name || "",
            description: data.description || "",
            website: data.website || "",
            logoUrl: data.logoUrl || "",
          });
        }
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const res = await fetch("/api/company", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setMessage({ type: "success", text: "Company profile updated successfully!" });
      router.refresh();
    } else {
      setMessage({ type: "error", text: "Failed to save company profile." });
    }
    setLoading(false);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setMessage(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setForm((prev) => ({ ...prev, logoUrl: data.url }));
      setMessage({ type: "success", text: "Logo uploaded! Click 'Save Profile' to save." });
    } catch (err) {
      setMessage({ type: "error", text: (err as Error).message || "Logo upload failed." });
    } finally {
      setUploadingLogo(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">Company Profile</h1>
      {message && (
        <p
          className={`mb-4 p-3 rounded-lg text-sm font-medium ${
            message.type === "success"
              ? "text-emerald-700 bg-emerald-50 border border-emerald-200"
              : "text-red-700 bg-red-50 border border-red-200"
          }`}
        >
          {message.text}
        </p>
      )}

      <form onSubmit={handleSave} className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 space-y-6">
        <div className="flex flex-col items-center gap-3 mb-4">
          <div className="w-32 h-32 rounded-xl bg-slate-100 border-2 border-dashed border-slate-300 overflow-hidden relative group">
            {form.logoUrl ? (
              <img src={form.logoUrl} alt="Logo" className="w-full h-full object-contain" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                No Logo
              </div>
            )}
            <label className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition">
              <span className="text-xs">{uploadingLogo ? "Uploading..." : "Upload Logo"}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleLogoUpload} className="hidden" />
            </label>
          </div>
          <label className="text-xs text-indigo-600 font-semibold cursor-pointer hover:underline">
            {uploadingLogo ? "Uploading..." : "Change Company Logo"}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleLogoUpload} className="hidden" />
          </label>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">Company Name</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Website</label>
          <input
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            placeholder="https://example.com"
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={5}
            placeholder="Tell us about your company..."
            className="w-full px-4 py-2 border rounded-lg"
          ></textarea>
        </div>
        <button
          type="submit"
          disabled={loading || uploadingLogo}
          className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}