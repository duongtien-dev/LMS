"use server";

import * as z from "zod";
import bcrypt from "bcryptjs";

import { unstable_update } from "@/auth";
import { db } from "@/lib/db";
import { SettingsSchema } from "@/schemas";
import { getUserByEmail, getUserById } from "@/data/user";
import { currentUser } from "@/lib/auth";

export const settings = async (values: z.infer<typeof SettingsSchema>) => {
  const user = await currentUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const dbUser = await getUserById(user.id!);

  if (!dbUser) {
    return { error: "Unauthorized" };
  }

  const validatedFields = SettingsSchema.safeParse(values);
  if (!validatedFields.success) {
    return { error: "Invalid fields!" };
  }

  const parsed = { ...validatedFields.data };

  if (user.isOAuth) {
    parsed.email = undefined;
    parsed.password = undefined;
    parsed.newPassword = undefined;
  }

  const updateData: {
    name?: string;
    password?: string;
  } = {};

  if (parsed.name !== undefined) {
    updateData.name = parsed.name;
  }

  if (parsed.password && parsed.newPassword && dbUser.password) {
    const passwordsMatch = await bcrypt.compare(
      parsed.password,
      dbUser.password,
    );

    if (!passwordsMatch) {
      return { error: "Current password is incorrect!" };
    }

    updateData.password = await bcrypt.hash(parsed.newPassword, 10);
  }

  const updatedUser = await db.user.update({
    where: { id: dbUser.id },
    data: updateData,
  });

  await unstable_update({
    user: {
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role ?? undefined,
    },
  });

  return { success: "Settings Updated!" };
};
