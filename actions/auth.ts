"use server";

import { prisma } from "@/lib/prisma";
import { registerSchema, RegisterInput } from "@/lib/validations/auth";
import bcrypt from "bcryptjs";
import { ZodError } from "zod";

/** bcrypt cost factor — 12 rounds is the OWASP recommended minimum for 2024+ */
const BCRYPT_ROUNDS = 12;

type RegisterResult =
  | { success: string; error?: never }
  | { error: string; success?: never };

export async function registerUser(data: RegisterInput): Promise<RegisterResult> {
  try {
    // 1. Re-validate server-side (never trust client-side validation alone)
    const validatedData = registerSchema.parse(data);

    // 2. Normalize email to lowercase to prevent duplicate account creation
    const normalizedEmail = validatedData.email.toLowerCase();

    // 3. Check for duplicate account
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });

    if (existingUser) {
      return { error: "An account with this email already exists." };
    }

    // 4. Hash password — 12 rounds provides strong protection against brute-force
    const hashedPassword = await bcrypt.hash(validatedData.password, BCRYPT_ROUNDS);

    // 5. Persist user — password hash stored, never plain text
    await prisma.user.create({
      data: {
        name: validatedData.name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
      },
    });

    return { success: "Account created successfully!" };
  } catch (error) {
    if (error instanceof ZodError) {
      const firstError = error.errors[0]?.message ?? "Invalid input.";
      return { error: firstError };
    }

    console.error("[REGISTER_ACTION]", error);
    return { error: "Failed to create account. Please try again." };
  }
}

