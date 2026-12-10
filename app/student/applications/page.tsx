import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import ApplicationsClient from "./ApplicationsClient";

export default async function MyApplications() {
  const session = await auth();
  if (!session || session.user.role !== "STUDENT") {
    redirect("/");
  }

  const [user, applications, runningInternships] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { defaultCvUrl: true },
    }),
    prisma.application.findMany({
      where: { studentId: session.user.id },
      include: { internship: { include: { company: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.internship.findMany({
      where: { status: "APPROVED", deadline: { gte: new Date() } },
      include: { company: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const appliedSet = new Set(applications.map((a) => a.internshipId));

  const serialized = applications.map((app) => ({
    id: app.id,
    status: app.status,
    cvUrl: app.cvUrl,
    createdAt: app.createdAt.toISOString(),
    interviewDate: app.interviewDate ? app.interviewDate.toISOString() : null,
    interviewDetails: app.interviewDetails,
    internship: {
      id: app.internship.id,
      title: app.internship.title,
      company: {
        name: app.internship.company.name,
      },
    },
  }));

  const runningJobs = runningInternships.map((j) => ({
    id: j.id,
    title: j.title,
    description: j.description,
    deadline: j.deadline.toISOString(),
    jobType: j.jobType,
    salary: j.salary,
    vacancy: j.vacancy,
    companyName: j.company.name,
    alreadyApplied: appliedSet.has(j.id),
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">My Applications</h1>
          <p className="text-slate-500 mt-1">
            Track your applied posts, interview schedule, or browse all running internships.
          </p>
        </div>
        {applications.length > 0 && (
          <a
            href="/api/applications/export"
            className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-700 transition shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
            </svg>
            Export CSV
          </a>
        )}
      </div>

      <ApplicationsClient
        applications={serialized}
        runningJobs={runningJobs}
        defaultCvUrl={user?.defaultCvUrl || null}
      />
    </div>
  );
}