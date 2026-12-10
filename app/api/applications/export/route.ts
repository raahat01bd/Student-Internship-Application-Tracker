import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session || session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const applications = await prisma.application.findMany({
    where: { studentId: session.user.id },
    include: { internship: { include: { company: true } } },
    orderBy: { createdAt: "desc" },
  });

  const escapeCsv = (val: string) => `"${(val || "").replace(/"/g, '""')}"`;

  const headers = [
    "Internship Title",
    "Company",
    "Status",
    "Applied Date",
    "Interview Date",
    "Interview Details",
    "CV",
  ];

  const rows = applications.map((app) => [
    escapeCsv(app.internship.title),
    escapeCsv(app.internship.company.name),
    escapeCsv(app.status),
    escapeCsv(new Date(app.createdAt).toLocaleDateString()),
    escapeCsv(app.interviewDate ? new Date(app.interviewDate).toLocaleString() : "N/A"),
    escapeCsv(app.interviewDetails || "N/A"),
    escapeCsv(app.cvUrl.startsWith("data:") ? "Uploaded PDF/Image" : app.cvUrl),
  ]);

  const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");

  return new NextResponse(csvContent, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="my_applications.csv"',
    },
  });
}