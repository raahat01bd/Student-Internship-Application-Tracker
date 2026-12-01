export default function AdminDashboard() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">
        Career Office Admin Dashboard
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 border-l-4 border-l-orange-500">
          <h3 className="text-slate-500 text-sm font-medium">Pending Verifications</h3>
          <p className="text-3xl font-bold text-orange-500 mt-2">7</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 border-l-4 border-l-green-500">
          <h3 className="text-slate-500 text-sm font-medium">Approved Posts</h3>
          <p className="text-3xl font-bold text-green-600 mt-2">24</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-slate-500 text-sm font-medium">Total Students</h3>
          <p className="text-3xl font-bold text-blue-600 mt-2">150+</p>
        </div>
      </div>
    </div>
  );
}