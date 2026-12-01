import { auth } from "@/auth";
import Link from "next/link";

export default async function RecruiterDashboard() {
  const session = await auth();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800">
          Recruiter Dashboard
        </h1>
        <Link 
          href="/recruiter/post" 
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 transition font-medium"
        >
          + Post New Internship
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-slate-500 text-sm font-medium">Active Posts</h3>
          <p className="text-3xl font-bold text-indigo-600 mt-2">4</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-slate-500 text-sm font-medium">Total Applicants</h3>
          <p className="text-3xl font-bold text-blue-600 mt-2">18</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-slate-500 text-sm font-medium">Pending Review</h3>
          <p className="text-3xl font-bold text-orange-500 mt-2">5</p>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold mb-4 text-slate-800">Your Posted Internships</h2>
        <p className="text-slate-500">No internships posted yet. Click the button above to create one.</p>
      </div>
    </div>
  );
}