import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import AdminClient from "./AdminClient";
import AccountRequests from "./AccountRequests";

function getDateWindow() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const sevenDaysFromNow = new Date(
    startOfToday.getTime() + 7 * 24 * 60 * 60 * 1000
  );
  return { startOfToday, sevenDaysFromNow };
}

export default async function AdminDashboard() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    redirect("/");
  }

  const currentAdmin = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isApproved: true },
  });

  if (!currentAdmin?.isApproved) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center space-y-3 shadow-sm">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold uppercase">
            Pending Admin Approval
          </span>
          <h1 className="text-2xl font-bold text-slate-800">
            Admin Access Request Sent
          </h1>
          <p className="text-slate-600 text-sm">
            Your request for Admin access is awaiting approval from the primary Career Office Admin. Once approved, refresh this page to unlock the dashboard.
          </p>
        </div>
      </div>
    );
  }

  const { startOfToday, sevenDaysFromNow } = getDateWindow();

  const [internships, applications, students, companies, pendingAccountRequests] =
    await Promise.all([
      prisma.internship.findMany({
        include: {
          company: true,
          applications: { select: { status: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.application.findMany({
        include: {
          student: { select: { name: true, email: true } },
          internship: {
            select: {
              title: true,
              company: { select: { name: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.findMany({
        where: { role: "STUDENT" },
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          bio: true,
          education: true,
          experience: true,
          skills: true,
          defaultCvUrl: true,
          _count: { select: { applications: true } },
        },
        orderBy: { name: "asc" },
      }),
      prisma.user.findMany({
        where: { role: "RECRUITER", isApproved: true },
        select: {
          id: true,
          name: true,
          email: true,
          company: {
            select: {
              id: true,
              name: true,
              description: true,
              website: true,
              logoUrl: true,
              _count: { select: { internships: true } },
            },
          },
        },
        orderBy: { name: "asc" },
      }),
      prisma.user.findMany({
        where: { isApproved: false, role: { in: ["RECRUITER", "ADMIN"] } },
        include: {
          company: {
            select: {
              name: true,
              website: true,
              description: true,
            },
          },
        },
        orderBy: { id: "desc" },
      }),
    ]);

  const serializedInternships = internships.map((i) => {
    const apps = i.applications;
    const isRunning = i.status === "APPROVED" && i.deadline >= startOfToday;
    const isClosingSoon =
      i.status === "APPROVED" &&
      i.deadline >= startOfToday &&
      i.deadline <= sevenDaysFromNow;
    const isExpired = i.status === "APPROVED" && i.deadline < startOfToday;

    return {
      id: i.id,
      title: i.title,
      description: i.description,
      requirements: i.requirements,
      createdAt: i.createdAt.toISOString(),
      deadline: i.deadline.toISOString(),
      status: i.status,
      jobType: i.jobType,
      hours: i.hours,
      salary: i.salary,
      vacancy: i.vacancy,
      rejectionReason: i.rejectionReason,
      isRunning,
      isClosingSoon,
      isExpired,
      applicantsCount: apps.length,
      shortlistedCount: apps.filter((a) => a.status === "SHORTLISTED").length,
      interviewCount: apps.filter((a) => a.status === "INTERVIEW").length,
      selectedCount: apps.filter(
        (a) => a.status === "SELECTED" || a.status === "ACCEPTED"
      ).length,
      company: {
        name: i.company.name,
        website: i.company.website,
      },
    };
  });

  const serializedStudents = students.map((s) => ({
    id: s.id,
    name: s.name,
    email: s.email,
    image: s.image,
    bio: s.bio,
    education: s.education,
    experience: s.experience,
    skills: s.skills,
    defaultCvUrl: s.defaultCvUrl,
    applicationsCount: s._count.applications,
  }));

  const serializedCompanies = companies.map((c) => ({
    id: c.id,
    recruiterName: c.name,
    email: c.email,
    companyName: c.company?.name || "Not set",
    description: c.company?.description || null,
    website: c.company?.website || null,
    logoUrl: c.company?.logoUrl || null,
    postsCount: c.company?._count.internships || 0,
  }));

  const serializedApplications = applications.map((a) => ({
    id: a.id,
    status: a.status === "ACCEPTED" ? "SELECTED" : a.status,
    cvUrl: a.cvUrl,
    createdAt: a.createdAt.toISOString(),
    interviewDate: a.interviewDate ? a.interviewDate.toISOString() : null,
    interviewDetails: a.interviewDetails,
    studentName: a.student.name,
    studentEmail: a.student.email,
    internshipTitle: a.internship.title,
    companyName: a.internship.company.name,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Career Office / Admin Dashboard
        </h1>
        <p className="text-slate-500 mt-1">
          Click any card below to inspect students, companies, running/expired jobs, approvals, and full application tracking.
        </p>
      </div>

      <AccountRequests requests={pendingAccountRequests} />

      <AdminClient
        internships={serializedInternships}
        students={serializedStudents}
        companies={serializedCompanies}
        applications={serializedApplications}
      />
    </div>
  );
}