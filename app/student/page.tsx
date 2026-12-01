import { auth } from "@/auth";
import Link from "next/link";

export default async function StudentDashboard() {
  const session = await auth();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-800 mb-6">
        Welcome back, {session?.user?.name}! 👋
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-slate-500 text-sm font-medium">Available Internships</h3>
          <p className="text-3xl font-bold text-indigo-600 mt-2">12</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-slate-500 text-sm font-medium">Applied</h3>
          <p className="text-3xl font-bold text-blue-600 mt-2">3</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-slate-500 text-sm font-medium">Shortlisted</h3>
          <p className="text-3xl font-bold text-green-600 mt-2">1</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 text-center">
        <h2 className="text-xl font-semibold mb-4">Ready to find your dream internship?</h2>
        <Link 
          href="/student/browse" 
          className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
        >
          Browse Internships
        </Link>
      </div>
    </div>
  );
}