import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import ApplyButton from "./browse/ApplyButton";
import BookmarkButton from "./browse/BookmarkButton";

const PIPELINE_STEPS = ["APPLIED", "SHORTLISTED", "INTERVIEW", "SELECTED"];

function getStepIndex(status: string) {
  if (status === "ACCEPTED" || status === "SELECTED") return 3;
  if (status === "INTERVIEW") return 2;
  if (status === "SHORTLISTED") return 1;
  return 0;
}

function getDateWindow() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const sevenDaysFromNow = new Date(
    startOfToday.getTime() + 7 * 24 * 60 * 60 * 1000
  );
  return { startOfToday, sevenDaysFromNow };
}

export default async function StudentDashboard() {
  const session = await auth();
  if (!session || session.user.role !== "STUDENT") {
    redirect("/");
  }

  const { startOfToday, sevenDaysFromNow } = getDateWindow();

  const [user, applications, runningInternships, runningCount, upcomingDeadlines] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: session.user.id },
        select: { name: true, defaultCvUrl: true },
      }),
      prisma.application.findMany({
        where: { studentId: session.user.id },
        include: { internship: { include: { company: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.internship.findMany({
        where: { status: "APPROVED", deadline: { gte: startOfToday } },
        include: {
          company: true,
          bookmarks: { where: { studentId: session.user.id } },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.internship.count({
        where: { status: "APPROVED", deadline: { gte: startOfToday } },
      }),
      prisma.internship.findMany({
        where: {
          status: "APPROVED",
          deadline: {
            lte: sevenDaysFromNow,
            gte: startOfToday,
          },
          OR: [
            { bookmarks: { some: { studentId: session.user.id } } },
            { applications: { none: { studentId: session.user.id } } },
          ],
        },
        include: { company: true },
        orderBy: { deadline: "asc" },
        take: 6,
      }),
    ]);

  const appliedCount = applications.length;
  const shortlistedCount = applications.filter((a) => a.status === "SHORTLISTED").length;
  const interviewCount = applications.filter((a) => a.status === "INTERVIEW").length;
  const selectedCount = applications.filter(
    (a) => a.status === "SELECTED" || a.status === "ACCEPTED"
  ).length;
  const rejectedCount = applications.filter((a) => a.status === "REJECTED").length;

  const appliedSet = new Set(applications.map((a) => a.internshipId));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Somvob-style Home Hero */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="inline-block bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full mb-3">
            🟢 {runningCount} Running Internships Available
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Welcome back, {user?.name || session.user?.name}! 👋
          </h1>
          <p className="text-indigo-100 mt-1 text-sm sm:text-base">
            Track your applications, interview calls, and apply to verified internships in one place.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            href="/student/browse"
            className="bg-white text-indigo-700 px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-50 transition shadow"
          >
            Browse All ({runningCount})
          </Link>
          <Link
            href="/student/applications"
            className="bg-indigo-800/60 border border-white/30 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-800 transition"
          >
            My Applications
          </Link>
        </div>
      </div>

      {/* 5-Card Status Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <Link href="/student/applications" className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 hover:border-indigo-300 transition">
          <p className="text-xs font-semibold text-slate-500 uppercase">Total Applied</p>
          <p className="text-3xl font-bold text-indigo-600 mt-2">{appliedCount}</p>
        </Link>
        <Link href="/student/applications" className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 hover:border-amber-300 transition">
          <p className="text-xs font-semibold text-slate-500 uppercase">Shortlisted</p>
          <p className="text-3xl font-bold text-amber-500 mt-2">{shortlistedCount}</p>
        </Link>
        <Link href="/student/applications" className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 hover:border-purple-300 transition">
          <p className="text-xs font-semibold text-slate-500 uppercase">Interview Calls</p>
          <p className="text-3xl font-bold text-purple-600 mt-2">{interviewCount}</p>
        </Link>
        <Link href="/student/applications" className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 hover:border-emerald-300 transition">
          <p className="text-xs font-semibold text-slate-500 uppercase">Job Confirmed</p>
          <p className="text-3xl font-bold text-emerald-600 mt-2">{selectedCount}</p>
        </Link>
        <Link href="/student/applications" className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 hover:border-rose-300 transition col-span-2 sm:col-span-1">
          <p className="text-xs font-semibold text-slate-500 uppercase">Rejected</p>
          <p className="text-3xl font-bold text-rose-500 mt-2">{rejectedCount}</p>
        </Link>
      </div>

      {/* Clickable Deadline Alerts */}
      {upcomingDeadlines.length > 0 && (
        <div className="bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-2xl p-6">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
            <h3 className="text-lg font-bold text-orange-800 flex items-center gap-2">
              <span>⏰</span> Deadline Alerts (Next 7 Days)
            </h3>
            <Link
              href="/student/browse?deadline=7d"
              className="text-xs font-bold text-orange-700 bg-white px-3 py-1.5 rounded-lg border border-orange-200 hover:bg-orange-100 transition"
            >
              View All Closing in 7 Days →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {upcomingDeadlines.map((int) => (
              <Link
                key={int.id}
                href="/student/browse?deadline=7d"
                className="flex items-center justify-between bg-white/80 hover:bg-white p-3 rounded-xl border border-orange-100 hover:border-orange-300 transition"
              >
                <div>
                  <p className="font-semibold text-slate-800">{int.title}</p>
                  <p className="text-xs text-slate-600">{int.company.name}</p>
                </div>
                <span className="text-xs font-bold text-red-600 bg-red-100 px-3 py-1 rounded-full">
                  {new Date(int.deadline).toLocaleDateString()}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Somvob-style Application Progress Tracker */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <div>
            <h2 className="text-lg font-bold text-slate-800">My Application Progress</h2>
            <p className="text-xs text-slate-500">Live tracking from Applied to Selection</p>
          </div>
          <Link href="/student/applications" className="text-sm text-indigo-600 font-semibold hover:underline">
            View Full History →
          </Link>
        </div>

        {applications.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            You haven&apos;t applied to any internships yet. Apply directly from the running internships below!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {applications.slice(0, 5).map((app) => {
              const isRejected = app.status === "REJECTED";
              const activeStep = getStepIndex(app.status);

              return (
                <div key={app.id} className="p-6 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-slate-800 text-base">
                        {app.internship.title}
                      </h3>
                      <p className="text-sm text-slate-500">
                        {app.internship.company.name} • Applied on{" "}
                        {new Date(app.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`self-start px-3 py-1 text-xs font-bold rounded-full ${
                        app.status === "APPLIED"
                          ? "bg-blue-100 text-blue-700"
                          : app.status === "SHORTLISTED"
                          ? "bg-amber-100 text-amber-700"
                          : app.status === "INTERVIEW"
                          ? "bg-purple-100 text-purple-700"
                          : app.status === "SELECTED" || app.status === "ACCEPTED"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {app.status === "ACCEPTED" ? "SELECTED" : app.status}
                    </span>
                  </div>

                  {!isRejected && (
                    <div className="grid grid-cols-4 gap-2 pt-1">
                      {PIPELINE_STEPS.map((step, idx) => {
                        const done = idx <= activeStep;
                        return (
                          <div key={step} className="flex flex-col gap-1">
                            <div
                              className={`h-2 rounded-full ${
                                done ? "bg-indigo-600" : "bg-slate-200"
                              }`}
                            />
                            <span
                              className={`text-[11px] font-medium ${
                                done ? "text-indigo-700" : "text-slate-400"
                              }`}
                            >
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {app.status === "INTERVIEW" && (app.interviewDate || app.interviewDetails) && (
                    <div className="bg-purple-50 border border-purple-200 rounded-xl p-3 text-sm text-purple-900">
                      <p className="font-bold">📅 Interview Scheduled</p>
                      {app.interviewDate && (
                        <p className="text-xs mt-0.5">
                          <strong>Date &amp; Time:</strong>{" "}
                          {new Date(app.interviewDate).toLocaleString()}
                        </p>
                      )}
                      {app.interviewDetails && (
                        <p className="text-xs mt-0.5">
                          <strong>Details:</strong> {app.interviewDetails}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Running Verified Internships Feed */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Running Internships ({runningCount})
            </h2>
            <p className="text-sm text-slate-500">
              Latest verified opportunities open for application
            </p>
          </div>
          <Link href="/student/browse" className="text-sm text-indigo-600 font-semibold hover:underline">
            Explore All →
          </Link>
        </div>

        {runningInternships.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500">
            No running internships available right now. Check back soon!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {runningInternships.map((internship) => (
              <div
                key={internship.id}
                className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col hover:shadow-md transition"
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">{internship.title}</h3>
                    <p className="text-sm text-indigo-600 font-medium">{internship.company.name}</p>
                  </div>
                  <BookmarkButton
                    internshipId={internship.id}
                    initialBookmarked={internship.bookmarks.length > 0}
                  />
                </div>
                <div className="flex flex-wrap gap-2 my-3">
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                    {internship.jobType}
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-medium">
                    {internship.salary || "Negotiable"}
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                    {internship.vacancy} Vacancy
                  </span>
                </div>
                <p className="text-sm text-slate-600 line-clamp-2 mb-4 flex-grow">
                  {internship.description}
                </p>
                <div className="mt-auto">
                  <div className="flex justify-between items-center text-xs text-slate-500 mb-3">
                    <span>Posted: {new Date(internship.createdAt).toLocaleDateString()}</span>
                    <span>
                      Deadline:{" "}
                      <span className="font-semibold text-red-500">
                        {new Date(internship.deadline).toLocaleDateString()}
                      </span>
                    </span>
                  </div>
                  <ApplyButton
                    internshipId={internship.id}
                    internshipTitle={internship.title}
                    defaultCvUrl={user?.defaultCvUrl}
                    alreadyApplied={appliedSet.has(internship.id)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}