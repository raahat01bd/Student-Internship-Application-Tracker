import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES = [
  "APPLIED",
  "SHORTLISTED",
  "INTERVIEW",
  "SELECTED",
  "ACCEPTED",
  "REJECTED",
];

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session || session.user.role !== "RECRUITER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const { status, interviewDate, interviewDetails } = await req.json();

    if (status && !VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid status value." }, { status: 400 });
    }

    const application = await prisma.application.findUnique({
      where: { id },
      include: { internship: { include: { company: true } } },
    });

    if (!application || application.internship.company.userId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const updated = await prisma.application.update({
      where: { id },
      data: {
        status: status ?? application.status,
        interviewDate:
          interviewDate !== undefined
            ? interviewDate
              ? new Date(interviewDate)
              : null
            : application.interviewDate,
        interviewDetails:
          interviewDetails !== undefined
            ? interviewDetails || null
            : application.interviewDetails,
      },
    });

    return NextResponse.json({ success: true, application: updated });
  } catch (error) {
    console.error("Update application error:", error);
    return NextResponse.json({ error: "Failed to update application" }, { status: 500 });
  }
}