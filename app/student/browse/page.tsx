import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import BrowseClient from "./BrowseClient";

function getDateWindow() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const sevenDaysFromNow = new Date(
    startOfToday.getTime() + 7 * 24 * 60 * 60 * 1000
  );
  return { startOfToday, sevenDaysFromNow };
}

export default async function BrowseInternships({
  searchParams,
}: {
  searchParams: Promise<{ deadline?: string }>;
}) {
  const session = await auth();
  if (!session || session.user.role !== "STUDENT") {
    redirect("/");
  }

  const sp = await searchParams;
  const initialClosingSoon = sp?.deadline === "7d";
  const { startOfToday, sevenDaysFromNow } = getDateWindow();

  const [user, internships, myApplications] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { defaultCvUrl: true },
    }),
    prisma.internship.findMany({
      where: { status: "APPROVED" },
      include: {
        company: true,
        bookmarks: { where: { studentId: session.user.id } },
      },
      orderBy: { deadline: "asc" },
    }),
    prisma.application.findMany({
      where: { studentId: session.user.id },
      select: { internshipId: true },
    }),
  ]);

  const appliedSet = new Set(myApplications.map((a) => a.internshipId));

  const items = internships.map((i) => ({
    id: i.id,
    title: i.title,
    description: i.description,
    requirements: i.requirements,
    createdAt: i.createdAt.toISOString(),
    deadline: i.deadline.toISOString(),
    isClosingSoon: i.deadline >= startOfToday && i.deadline <= sevenDaysFromNow,
    jobType: i.jobType,
    hours: i.hours,
    salary: i.salary,
    vacancy: i.vacancy,
    company: {
      name: i.company.name,
      description: i.company.description,
      website: i.company.website,
      logoUrl: i.company.logoUrl,
    },
    isBookmarked: i.bookmarks.length > 0,
    alreadyApplied: appliedSet.has(i.id),
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">Available Internships</h1>
        <p className="text-slate-500 mt-1">
          Browse verified opportunities approved by the Career Office.
        </p>
      </div>
      <BrowseClient
        internships={items}
        defaultCvUrl={user?.defaultCvUrl || null}
        initialClosingSoon={initialClosingSoon}
      />
    </div>
  );
}