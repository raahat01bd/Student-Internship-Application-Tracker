import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import ApplicantActions from "./ApplicantActions";

export default async function ApplicantsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session || session.user.role !== "RECRUITER") {
    redirect("/");
  }

  const { id } = await params;

  const internship = await prisma.internship.findUnique({
    where: { id },
    include: {
      company: true,
      applications: {
        include: { student: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!internship || internship.company.userId !== session.user.id) {
    return notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Applicants for {internship.title}
          </h1>
          <p className="text-slate-500 mt-1">
            {internship.company.name} • {internship.applications.length} Total Applicants
          </p>
        </div>
        <Link href="/recruiter" className="text-sm text-indigo-600 font-semibold hover:underline">
          ← Back to Recruiter Dashboard
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="divide-y divide-slate-200">
          {internship.applications.length === 0 ? (
            <p className="p-8 text-center text-slate-500">No applicants yet.</p>
          ) : (
            internship.applications.map((app) => (
              <div
                key={app.id}
                className="p-6 flex flex-col lg:flex-row justify-between items-start gap-6"
              >
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0 overflow-hidden">
                    {app.student.image ? (
                      <img
                        src={app.student.image}
                        alt={app.student.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      app.student.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="space-y-1 flex-1">
                    <h3 className="text-lg font-bold text-slate-800">
                      {app.student.name}
                    </h3>
                    <p className="text-sm text-slate-500">{app.student.email}</p>
                    {app.student.education && (
                      <p className="text-xs text-slate-600">
                        <strong>Education:</strong> {app.student.education}
                      </p>
                    )}
                    {app.student.skills && (
                      <p className="text-xs text-slate-600">
                        <strong>Skills:</strong> {app.student.skills}
                      </p>
                    )}
                    {app.student.bio && (
                      <p className="text-xs text-slate-500 line-clamp-2">{app.student.bio}</p>
                    )}
                    <div className="pt-1 flex items-center gap-4">
                      <a
                        href={app.cvUrl}
                        download={`${app.student.name.replace(/\s+/g, "_")}_CV.pdf`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-indigo-600 hover:underline font-semibold"
                      >
                        View / Download CV
                      </a>
                      <span className="text-xs text-slate-400">
                        Applied {new Date(app.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <ApplicantActions
                  applicationId={app.id}
                  currentStatus={app.status === "ACCEPTED" ? "SELECTED" : app.status}
                  initialInterviewDate={
                    app.interviewDate
                      ? new Date(app.interviewDate).toISOString().slice(0, 16)
                      : ""
                  }
                  initialInterviewDetails={app.interviewDetails || ""}
                />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}