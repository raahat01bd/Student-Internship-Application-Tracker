import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const role = req.auth?.user?.role;
  const path = req.nextUrl.pathname;

  const isAuthRoute = path === "/login" || path === "/register";

  // ১. লগইন না থাকলে এবং লগইন/রেজিস্টার পেজে না থাকলে -> লগইন পেজে পাঠাবে
  if (!isLoggedIn && !isAuthRoute) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // ২. লগইন থাকলে এবং আবার লগইন/রেজিস্টার পেজে গেলে -> ড্যাশবোর্ডে পাঠাবে
  if (isLoggedIn && isAuthRoute) {
    if (role === "STUDENT") return NextResponse.redirect(new URL("/student", req.url));
    if (role === "RECRUITER") return NextResponse.redirect(new URL("/recruiter", req.url));
    if (role === "ADMIN") return NextResponse.redirect(new URL("/admin", req.url));
    return NextResponse.redirect(new URL("/", req.url));
  }

  // ৩. রোল অনুযায়ী পেজ প্রোটেকশন
  if (isLoggedIn) {
    if (path.startsWith("/admin") && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }
    if (path.startsWith("/recruiter") && role !== "RECRUITER") {
      return NextResponse.redirect(new URL("/", req.url));
    }
    if (path.startsWith("/student") && role !== "STUDENT") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};