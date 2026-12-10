import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await auth();
  if (!session || session.user.role !== "RECRUITER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, description, website, logoUrl } = await req.json();

  try {
    await prisma.company.upsert({
      where: { userId: session.user.id },
      update: { name, description, website, logoUrl },
      create: { name, description, website, logoUrl, userId: session.user.id },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to save company profile" }, { status: 500 });
  }
}

export async function GET() {
  const session = await auth();
  if (!session || session.user.role !== "RECRUITER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const company = await prisma.company.findUnique({ where: { userId: session.user.id } });
  return NextResponse.json(company || {});
}