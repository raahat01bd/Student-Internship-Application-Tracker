"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { upload } from "@vercel/blob/client";

export default function StudentProfile() {
  const { data: session, update } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  
  const [form, setForm] = useState({
    name: "",
    bio: "",
    education: "",
    experience: "",
    skills: "",
    image: "",
    defaultCvUrl: "",
  });

  const [uploadingCv, setUploadingCv] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  useEffect(() => {
    if (session?.user) {
      const user = session.user as any;
      setForm({
        name: user.name || "",
        bio: user.bio || "",
        education: user.education || "",
        experience: user.experience || "",
        skills: user.skills || "",
        image: user.image || "",
        defaultCvUrl: user.defaultCvUrl || "",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  const handleSave = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
  setMessage("");
  
  const res = await fetch("/api/profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(form),
  });

  if (res.ok) {
    await update({ user: form }); // এখানে update() ফাংশনটি কল করতে হবে
    setMessage("Profile updated successfully!");
  } else {
    setMessage("Failed to update.");
  }
  setLoading(false);
  router.refresh();
};

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: "cv" | "image") => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === "cv") setUploadingCv(true);
    else setUploadingImg(true);

    try {
      const newBlob = await upload(file.name, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
      });
      
      if (type === "cv") setForm({ ...form, defaultCvUrl: newBlob.url });
      else setForm({ ...form, image: newBlob.url });
    } catch (err) {
      alert("Upload failed. Please try again.");
    } finally {
      if (type === "cv") setUploadingCv(false);
      else setUploadingImg(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">My Profile</h1>
      
      {message && (
        <p className={`mb-4 p-3 rounded-lg ${message.includes("success") ? "text-green-600 bg-green-50" : "text-red-600 bg-red-50"}`}>
          {message}
        </p>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Profile Picture & Basic Info */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-6 items-start">
          <div className="flex flex-col items-center gap-3">
            <div className="w-32 h-32 rounded-full bg-slate-100 border-4 border-indigo-100 overflow-hidden relative group">
              {form.image ? (
                <img src={form.image} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-4xl font-bold">
                  {form.name?.charAt(0).toUpperCase()}
                </div>
              )}
              <label className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition">
                <span className="text-xs">Change</span>
                <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, "image")} className="hidden" />
              </label>
            </div>
            {uploadingImg && <p className="text-xs text-indigo-600">Uploading...</p>}
          </div>

          <div className="flex-1 space-y-4 w-full">
            <div>
              <label className="block text-sm font-semibold mb-1">Full Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Bio / Summary</label>
              <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3} placeholder="Tell employers about yourself..." className="w-full px-4 py-2 border rounded-lg"></textarea>
            </div>
          </div>
        </div>

        {/* CV Upload */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold mb-4">Default CV</h2>
          <div className="flex items-center gap-4">
            {form.defaultCvUrl ? (
              <div className="flex-1 flex items-center justify-between bg-green-50 p-3 rounded-lg border border-green-200">
                <a href={form.defaultCvUrl} target="_blank" className="text-green-700 font-medium hover:underline">View Current CV</a>
                <span className="text-xs text-green-600 font-semibold">Saved</span>
              </div>
            ) : (
              <p className="flex-1 text-slate-500 text-sm">No CV uploaded yet.</p>
            )}
            <label className="cursor-pointer bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition">
              {uploadingCv ? "Uploading..." : form.defaultCvUrl ? "Replace CV" : "Upload CV"}
              <input type="file" accept=".pdf" onChange={(e) => handleFileUpload(e, "cv")} className="hidden" />
            </label>
          </div>
        </div>

        {/* Education */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold mb-4">Education</h2>
          <textarea value={form.education} onChange={(e) => setForm({ ...form, education: e.target.value })} rows={4} placeholder="E.g., BSc in CSE from BUBT (2021-2025)" className="w-full px-4 py-2 border rounded-lg"></textarea>
        </div>

        {/* Experience */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold mb-4">Experience</h2>
          <textarea value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} rows={4} placeholder="E.g., Software Engineering Intern at XYZ Ltd (2024)" className="w-full px-4 py-2 border rounded-lg"></textarea>
        </div>

        {/* Skills */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold mb-4">Skills</h2>
          <input value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="React, Node.js, Python, SQL" className="w-full px-4 py-2 border rounded-lg" />
        </div>

        <button type="submit" disabled={loading} className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition disabled:opacity-50">
          {loading ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}