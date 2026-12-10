import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  const role = session.user?.role;

  if (role === "STUDENT") redirect("/student");
  if (role === "RECRUITER") redirect("/recruiter");
  if (role === "ADMIN") redirect("/admin");

  return <div>Loading...</div>;
}