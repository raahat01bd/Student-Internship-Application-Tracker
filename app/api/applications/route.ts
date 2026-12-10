import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session || session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const applications = await prisma.application.findMany({
      where: { studentId: session.user.id },
      include: { internship: { include: { company: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(applications);
  } catch (error) {
    console.error("Fetch applications error:", error);
    return NextResponse.json({ error: "Failed to fetch applications" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session || session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { internshipId, cvUrl } = await req.json();

    if (!internshipId || !cvUrl) {
      return NextResponse.json(
        { error: "Internship ID and CV are required." },
        { status: 400 }
      );
    }

    const internship = await prisma.internship.findUnique({
      where: { id: internshipId },
    });

    if (!internship || internship.status !== "APPROVED") {
      return NextResponse.json(
        { error: "This internship is not available for applications." },
        { status: 400 }
      );
    }

    const existing = await prisma.application.findFirst({
      where: {
        studentId: session.user.id,
        internshipId,
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "You have already applied for this internship." },
        { status: 400 }
      );
    }

    const application = await prisma.application.create({
      data: {
        studentId: session.user.id,
        internshipId,
        cvUrl,
        status: "APPLIED",
      },
    });

    return NextResponse.json({ success: true, application }, { status: 201 });
  } catch (error) {
    console.error("Apply error:", error);
    return NextResponse.json(
      { error: "Failed to submit application." },
      { status: 500 }
    );
  }
}