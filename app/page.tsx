import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await auth();

  // লগইন না থাকলে লগইন পেজে পাঠাবে
  if (!session) {
    redirect("/login");
  }

  const role = session.user?.role;

  // রোল অনুযায়ী ড্যাশবোর্ডে পাঠাবে
  if (role === "STUDENT") redirect("/student");
  if (role === "RECRUITER") redirect("/recruiter");
  if (role === "ADMIN") redirect("/admin");

  return <div>Loading...</div>;
}