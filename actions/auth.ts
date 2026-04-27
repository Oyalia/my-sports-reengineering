"use server";

import { prisma } from "@/lib/prisma";
import { registerSchema, RegisterInput } from "@/lib/validations/auth";
import bcrypt from "bcryptjs";

export async function registerUser(data: RegisterInput) {
  try {
    const validatedData = registerSchema.parse(data);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      return { error: "Email is already registered" };
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    // Create user in the database
    await prisma.user.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        password: hashedPassword,
      },
    });

    return { success: "User registered successfully! Please log in." };
  } catch (error: any) {
    console.error("Registration error:", error);
    return { error: "Failed to register user. Please try again." };
  }
}
