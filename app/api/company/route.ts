import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// প্রোফাইল লোড করার জন্য GET মেথড
export async function GET() {
  const session = await auth();
  if (!session || session.user.role !== "RECRUITER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const company = await prisma.company.findUnique({
      where: { userId: session.user.id }
    });
    return NextResponse.json(company || {}); // ডেটা না থাকলে খালি অবজেক্ট পাঠাবে
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch company" }, { status: 500 });
  }
}

// প্রোফাইল সেভ করার জন্য POST মেথড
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