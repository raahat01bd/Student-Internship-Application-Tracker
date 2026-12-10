import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const currentAdmin = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isApproved: true },
  });

  if (!currentAdmin?.isApproved) {
    return NextResponse.json(
      { error: "Admin approval required" },
      { status: 403 }
    );
  }

  const { userId, action } = await req.json();
  if (!userId || !["APPROVE", "REJECT"].includes(action)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (action === "APPROVE") {
    await prisma.user.update({
      where: { id: userId },
      data: { isApproved: true },
    });
  } else {
    await prisma.user.delete({
      where: { id: userId, isApproved: false },
    });
  }

  return NextResponse.json({ success: true });
}