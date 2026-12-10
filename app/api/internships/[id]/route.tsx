import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const internship = await prisma.internship.findUnique({
      where: { id },
      include: { company: true, _count: { select: { applications: true } } },
    });

    if (!internship) {
      return NextResponse.json({ error: "Internship not found" }, { status: 404 });
    }

    const isOwner = internship.company.userId === session.user.id;
    const isAdmin = session.user.role === "ADMIN";
    const isApproved = internship.status === "APPROVED";

    if (!isOwner && !isAdmin && !isApproved) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json(internship);
  } catch (error) {
    console.error("Get internship error:", error);
    return NextResponse.json({ error: "Failed to fetch internship" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session || session.user.role !== "RECRUITER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const internship = await prisma.internship.findUnique({
      where: { id },
      include: { company: true },
    });

    if (!internship || internship.company.userId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      title,
      description,
      requirements,
      deadline,
      jobType,
      hours,
      salary,
      vacancy,
      resubmit,
    } = body;

    if (!title || !description || !requirements || !deadline) {
      return NextResponse.json(
        { error: "Title, description, requirements, and deadline are required." },
        { status: 400 }
      );
    }

    const shouldResetToPending =
      internship.status === "REJECTED" || resubmit === true;

    const updated = await prisma.internship.update({
      where: { id },
      data: {
        title: title.trim(),
        description: description.trim(),
        requirements: requirements.trim(),
        deadline: new Date(deadline),
        jobType: jobType || internship.jobType,
        hours: hours ?? internship.hours,
        salary: salary || "Negotiable",
        vacancy: Number(vacancy) || 1,
        ...(shouldResetToPending
          ? { status: "PENDING", rejectionReason: null }
          : {}),
      },
    });

    return NextResponse.json({ success: true, internship: updated });
  } catch (error) {
    console.error("Update internship error:", error);
    return NextResponse.json({ error: "Failed to update internship" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { status, rejectionReason } = await req.json();

  if (!["APPROVED", "REJECTED", "PENDING"].includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  if (status === "REJECTED" && (!rejectionReason || !rejectionReason.trim())) {
    return NextResponse.json(
      { error: "Please provide a reason/comment for rejection." },
      { status: 400 }
    );
  }

  try {
    const updated = await prisma.internship.update({
      where: { id },
      data: {
        status,
        rejectionReason: status === "REJECTED" ? rejectionReason.trim() : null,
      },
    });
    return NextResponse.json({ success: true, internship: updated });
  } catch (error) {
    console.error("Admin patch error:", error);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session || session.user.role !== "RECRUITER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const internship = await prisma.internship.findUnique({
      where: { id },
      include: { company: true },
    });

    if (!internship || internship.company.userId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.internship.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete internship error:", error);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}