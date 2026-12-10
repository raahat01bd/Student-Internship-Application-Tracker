import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  href: string;
  type: "info" | "success" | "warning" | "danger";
  time: string;
}

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const role = session.user.role;
  const userId = session.user.id;
  const notifications: NotificationItem[] = [];

  try {
    if (role === "ADMIN") {
      const [pendingPosts, recentApps] = await Promise.all([
        prisma.internship.findMany({
          where: { status: "PENDING" },
          include: { company: true },
          orderBy: { updatedAt: "desc" },
          take: 10,
        }),
        prisma.application.findMany({
          include: {
            student: { select: { name: true } },
            internship: { include: { company: { select: { name: true } } } },
          },
          orderBy: { createdAt: "desc" },
          take: 8,
        }),
      ]);

      for (const post of pendingPosts) {
        const isEdited =
          post.updatedAt.getTime() - post.createdAt.getTime() > 5000;
        notifications.push({
          id: `admin-post-${post.id}-${post.updatedAt.getTime()}`,
          title: isEdited ? "Internship Updated / Resubmitted" : "New Internship Posted",
          message: `${post.company.name} posted "${post.title}" — waiting for review.`,
          href: "/admin",
          type: "warning",
          time: post.updatedAt.toISOString(),
        });
      }

      for (const app of recentApps) {
        notifications.push({
          id: `admin-app-${app.id}`,
          title: "New Student Application",
          message: `${app.student.name} applied for "${app.internship.title}" at ${app.internship.company.name}.`,
          href: "/admin",
          type: "info",
          time: app.createdAt.toISOString(),
        });
      }
    } else if (role === "RECRUITER") {
      const [myPosts, recentApps] = await Promise.all([
        prisma.internship.findMany({
          where: { company: { userId } },
          orderBy: { updatedAt: "desc" },
          take: 10,
        }),
        prisma.application.findMany({
          where: { internship: { company: { userId } } },
          include: {
            student: { select: { name: true } },
            internship: { select: { id: true, title: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 10,
        }),
      ]);

      for (const app of recentApps) {
        notifications.push({
          id: `rec-app-${app.id}`,
          title: "New Applicant",
          message: `${app.student.name} applied for "${app.internship.title}".`,
          href: `/recruiter/applicants/${app.internship.id}`,
          type: "info",
          time: app.createdAt.toISOString(),
        });
      }

      for (const post of myPosts) {
        if (post.status === "APPROVED") {
          notifications.push({
            id: `rec-approved-${post.id}`,
            title: "Post Approved by Admin",
            message: `"${post.title}" is now live for students.`,
            href: "/recruiter",
            type: "success",
            time: post.updatedAt.toISOString(),
          });
        } else if (post.status === "REJECTED") {
          notifications.push({
            id: `rec-rejected-${post.id}-${post.updatedAt.getTime()}`,
            title: "Post Rejected — Action Needed",
            message: `"${post.title}" was rejected: ${post.rejectionReason || "Check Admin note"}`,
            href: `/recruiter/edit/${post.id}`,
            type: "danger",
            time: post.updatedAt.toISOString(),
          });
        }
      }
    } else if (role === "STUDENT") {
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      const sevenDaysFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      const [myApps, newJobs, deadlineJobs] = await Promise.all([
        prisma.application.findMany({
          where: {
            studentId: userId,
            status: {
              in: ["SHORTLISTED", "INTERVIEW", "SELECTED", "ACCEPTED", "REJECTED"],
            },
          },
          include: { internship: { include: { company: true } } },
          orderBy: { createdAt: "desc" },
          take: 20,
        }),
        prisma.internship.findMany({
          where: {
            status: "APPROVED",
            deadline: { gte: startOfToday },
          },
          include: { company: true },
          orderBy: { createdAt: "desc" },
          take: 5,
        }),
        prisma.internship.findMany({
          where: {
            status: "APPROVED",
            deadline: { lte: sevenDaysFromNow, gte: startOfToday },
            OR: [
              { bookmarks: { some: { studentId: userId } } },
              { applications: { none: { studentId: userId } } },
            ],
          },
          include: { company: true },
          orderBy: { deadline: "asc" },
          take: 5,
        }),
      ]);

      for (const app of myApps) {
        const st = app.status === "ACCEPTED" ? "SELECTED" : app.status;
        if (st === "SHORTLISTED") {
          notifications.push({
            id: `stu-app-${app.id}-${st}`,
            title: "You Were Shortlisted! ⭐",
            message: `${app.internship.company.name} shortlisted you for "${app.internship.title}".`,
            href: "/student/applications",
            type: "warning",
            time: app.createdAt.toISOString(),
          });
        } else if (st === "INTERVIEW") {
          const ivStamp = app.interviewDate
            ? new Date(app.interviewDate).getTime()
            : "pending";
          notifications.push({
            id: `stu-app-${app.id}-${st}-${ivStamp}`,
            title: "Interview Call 📅",
            message: `${app.internship.company.name} invited you for "${app.internship.title}"${
              app.interviewDate
                ? ` on ${new Date(app.interviewDate).toLocaleString()}`
                : ""
            }${app.interviewDetails ? ` (${app.interviewDetails})` : ""}.`,
            href: "/student/applications",
            type: "info",
            time: app.createdAt.toISOString(),
          });
        } else if (st === "SELECTED") {
          notifications.push({
            id: `stu-app-${app.id}-${st}`,
            title: "Job Confirmed! 🎉",
            message: `Congratulations! You are selected for "${app.internship.title}" at ${app.internship.company.name}.`,
            href: "/student/applications",
            type: "success",
            time: app.createdAt.toISOString(),
          });
        } else if (st === "REJECTED") {
          notifications.push({
            id: `stu-app-${app.id}-${st}`,
            title: "Application Update",
            message: `Your application for "${app.internship.title}" was not selected.`,
            href: "/student/applications",
            type: "danger",
            time: app.createdAt.toISOString(),
          });
        }
      }

      for (const job of deadlineJobs) {
        notifications.push({
          id: `stu-deadline-${job.id}`,
          title: "Deadline Reminder ⏰",
          message: `"${job.title}" at ${job.company.name} closes on ${new Date(
            job.deadline
          ).toLocaleDateString()}.`,
          href: "/student/browse",
          type: "warning",
          time: job.deadline.toISOString(),
        });
      }

      for (const job of newJobs) {
        notifications.push({
          id: `stu-job-${job.id}`,
          title: "New Internship Available",
          message: `${job.company.name} is hiring for "${job.title}".`,
          href: "/student/browse",
          type: "info",
          time: job.createdAt.toISOString(),
        });
      }
    }

    return NextResponse.json({ notifications: notifications.slice(0, 15) });
  } catch (error) {
    console.error("Notifications error:", error);
    return NextResponse.json({ notifications: [] });
  }
}