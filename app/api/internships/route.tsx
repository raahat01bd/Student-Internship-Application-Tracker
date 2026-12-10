import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await auth();
  if (!session || session.user.role !== "RECRUITER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await req.json();

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { company: true },
    });

    if (!user?.isApproved) {
      return NextResponse.json(
        { error: "Account pending admin approval" },
        { status: 403 }
      );
    }

    let companyId = user.company?.id;

    if (!companyId) {
      const company = await prisma.company.create({
        data: { name: user.name + " Company", userId: session.user.id },
      });
      companyId = company.id;
    }

    await prisma.internship.create({
      data: {
        ...data,
        deadline: new Date(data.deadline),
        companyId,
        status: "PENDING",
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to create internship" },
      { status: 500 }
    );
  }
}