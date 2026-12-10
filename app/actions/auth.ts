"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";

export async function registerUser(formData: FormData) {
  const name = (formData.get("name") as string)?.trim();
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;
  const role = formData.get("role") as Role;

  if (!name || !email || !password || !role) {
    return { error: "All fields are required." };
  }

  if (!["STUDENT", "RECRUITER", "ADMIN"].includes(role)) {
    return { error: "Invalid role selected." };
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return { error: "Email already registered." };

    const hashedPassword = await bcrypt.hash(password, 10);
    const isApproved = role === "STUDENT";

    await prisma.user.create({
      data: { name, email, password: hashedPassword, role, isApproved },
    });

    return { success: true };
  } catch (error) {
    console.error("Registration error:", error);
    return { error: "Something went wrong during registration." };
  }
}