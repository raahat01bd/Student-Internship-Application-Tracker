import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import RecruiterClient from "./RecruiterClient";

function getDateWindow() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const sevenDaysFromNow = new Date(
    startOfToday.getTime() + 7 * 24 * 60 * 60 * 1000
  );
  return { startOfToday, sevenDaysFromNow };
}

export default async function RecruiterDashboard() {
  const session = await auth();
  if (!session || session.user.role !== "RECRUITER") {
    redirect("/");
  }

  const currentUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { company: true },
  });

  if (!currentUser?.isApproved) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center space-y-4 shadow-sm">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold uppercase">
            Account Under Review
          </span>
          <h1 className="text-2xl font-bold text-slate-800">
            Waiting for Career Office Admin Approval
          </h1>
          <p className="text-slate-600 text-sm">
            Your company account is currently in review. Please complete your Company Profile so the Admin can verify your details and unlock posting access.
          </p>
          <div className="pt-2">
            <Link
              href="/recruiter/profile"
              className="inline-block bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-700 transition"
            >
              {currentUser?.company ? "Update Company Profile" : "Complete Company Profile"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { startOfToday, sevenDaysFromNow } = getDateWindow();

  const internships = await prisma.internship.findMany({
    where: { company: { userId: session.user.id } },
    include: {
      applications: {
        include: {
          student: { select: { name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
      },
      company: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const serializedPosts = internships.map((internship) => {
    const apps = internship.applications;
    return {
      id: internship.id,
      title: internship.title,
      description: internship.description,
      requirements: internship.requirements,
      createdAt: internship.createdAt.toISOString(),
      deadline: internship.deadline.toISOString(),
      status: internship.status,
      jobType: internship.jobType,
      hours: internship.hours,
      salary: internship.salary,
      vacancy: internship.vacancy,
      rejectionReason: internship.rejectionReason,
      isClosingSoon:
        internship.status === "APPROVED" &&
        internship.deadline >= startOfToday &&
        internship.deadline <= sevenDaysFromNow,
      applicantsCount: apps.length,
      shortlistedCount: apps.filter((a) => a.status === "SHORTLISTED").length,
      interviewCount: apps.filter((a) => a.status === "INTERVIEW").length,
      selectedCount: apps.filter(
        (a) => a.status === "SELECTED" || a.status === "ACCEPTED"
      ).length,
    };
  });

  const serializedApps = internships.flatMap((internship) =>
    internship.applications.map((app) => ({
      id: app.id,
      status: app.status === "ACCEPTED" ? "SELECTED" : app.status,
      cvUrl: app.cvUrl,
      createdAt: app.createdAt.toISOString(),
      interviewDate: app.interviewDate ? app.interviewDate.toISOString() : null,
      interviewDetails: app.interviewDetails,
      studentName: app.student.name,
      studentEmail: app.student.email,
      internshipId: internship.id,
      internshipTitle: internship.title,
    }))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Recruiter Dashboard</h1>
          <p className="text-slate-500 mt-1">
            Click any stat card to view full applicant details, or manage your internship postings below.
          </p>
        </div>
        <Link
          href="/recruiter/post"
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition font-medium"
        >
          + Post New Internship
        </Link>
      </div>

      <RecruiterClient
        internships={serializedPosts}
        applications={serializedApps}
      />
    </div>
  );
}