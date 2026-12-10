import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const sevenDaysFromNow = new Date(
      startOfToday.getTime() + 7 * 24 * 60 * 60 * 1000
    );

    const [adminUser, students, companies, internships, applications] =
      await Promise.all([
        prisma.user.findUnique({
          where: { id: session.user.id },
          select: { name: true },
        }),
        prisma.user.findMany({
          where: { role: "STUDENT" },
          select: {
            id: true,
            name: true,
            email: true,
            education: true,
            skills: true,
            _count: { select: { applications: true } },
          },
          orderBy: { name: "asc" },
        }),
        prisma.user.findMany({
          where: { role: "RECRUITER" },
          select: {
            id: true,
            name: true,
            email: true,
            company: {
              select: {
                id: true,
                name: true,
                website: true,
                _count: { select: { internships: true } },
              },
            },
          },
          orderBy: { name: "asc" },
        }),
        prisma.internship.findMany({
          include: {
            company: { select: { name: true } },
            applications: { select: { status: true } },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.application.findMany({
          include: {
            student: { select: { name: true, email: true } },
            internship: {
              select: {
                id: true,
                title: true,
                company: { select: { name: true } },
              },
            },
          },
          orderBy: { createdAt: "desc" },
        }),
      ]);

    const approvedPosts = internships.filter((i) => i.status === "APPROVED");
    const closingSoonPosts = approvedPosts.filter(
      (i) => i.deadline >= startOfToday && i.deadline <= sevenDaysFromNow
    );

    const shortlistedApps = applications.filter((a) => a.status === "SHORTLISTED");
    const interviewApps = applications.filter((a) => a.status === "INTERVIEW");
    const selectedApps = applications.filter(
      (a) => a.status === "SELECTED" || a.status === "ACCEPTED"
    );

    return NextResponse.json({
      adminName: adminUser?.name || session.user.name || "",
      stats: {
        students: students.length,
        companies: companies.length,
        internships: internships.length,
        approvedPosts: approvedPosts.length,
        closingSoon: closingSoonPosts.length,
        applications: applications.length,
        shortlisted: shortlistedApps.length,
        interview: interviewApps.length,
        selected: selectedApps.length,
      },
      details: {
        students: students.map((s) => ({
          id: s.id,
          name: s.name,
          email: s.email,
          education: s.education,
          skills: s.skills,
          applicationsCount: s._count.applications,
        })),
        companies: companies.map((c) => ({
          id: c.id,
          recruiterName: c.name,
          email: c.email,
          companyName: c.company?.name || "Not set",
          website: c.company?.website || null,
          postsCount: c.company?._count.internships || 0,
        })),
        internships: internships.map((i) => ({
          id: i.id,
          title: i.title,
          companyName: i.company.name,
          status: i.status,
          createdAt: i.createdAt.toISOString(),
          deadline: i.deadline.toISOString(),
          isClosingSoon:
            i.status === "APPROVED" &&
            i.deadline >= startOfToday &&
            i.deadline <= sevenDaysFromNow,
          applicantsCount: i.applications.length,
          selectedCount: i.applications.filter(
            (a) => a.status === "SELECTED" || a.status === "ACCEPTED"
          ).length,
        })),
        applications: applications.map((a) => ({
          id: a.id,
          status: a.status === "ACCEPTED" ? "SELECTED" : a.status,
          createdAt: a.createdAt.toISOString(),
          cvUrl: a.cvUrl,
          interviewDate: a.interviewDate ? a.interviewDate.toISOString() : null,
          interviewDetails: a.interviewDetails,
          studentName: a.student.name,
          studentEmail: a.student.email,
          internshipTitle: a.internship.title,
          companyName: a.internship.company.name,
        })),
      },
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name } = await req.json();
  try {
    await prisma.user.update({ where: { id: session.user.id }, data: { name } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}