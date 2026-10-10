import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { UserRole } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await currentUser();
  const base = new URL(req.url);

  if (!user?.id) {
    return NextResponse.redirect(new URL("/auth", base));
  }

  switch (user.role) {
    case UserRole.ADMIN:
      return NextResponse.redirect(new URL("/admin", base));
    case UserRole.TEACHER:
      return NextResponse.redirect(new URL("/teacher/dashboard", base));
    default:
      return NextResponse.redirect(new URL("/student/dashboard", base));
  }
}