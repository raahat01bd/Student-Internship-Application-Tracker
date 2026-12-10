import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isAuthRoute = path === "/login" || path === "/register";

  // NextAuth v5 সেশন কুকি
  const sessionCookie = 
    request.cookies.get("authjs.session-token") || 
    request.cookies.get("__Secure-authjs.session-token");
    
  const isLoggedIn = !!sessionCookie;

  // ১. লগইন না থাকলে এবং প্রোটেক্টেড রুটে গেলে -> লগইন পেজে পাঠাবে
  if (!isLoggedIn && !isAuthRoute) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // ২. লগইন থাকলে এবং লগইন/রেজিস্টার পেজে গেলে -> হোমে পাঠাবে
  if (isLoggedIn && isAuthRoute) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};