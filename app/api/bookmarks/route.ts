import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await auth();
  if (!session || session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { internshipId } = await req.json();

  try {
    const existing = await prisma.bookmark.findUnique({
      where: { studentId_internshipId: { studentId: session.user.id, internshipId } },
    });

    if (existing) {
      await prisma.bookmark.delete({ where: { id: existing.id } });
      return NextResponse.json({ bookmarked: false });
    } else {
      await prisma.bookmark.create({ data: { studentId: session.user.id, internshipId } });
      return NextResponse.json({ bookmarked: true });
    }
  } catch (error) {
    return NextResponse.json({ error: "Failed to toggle bookmark" }, { status: 500 });
  }
}