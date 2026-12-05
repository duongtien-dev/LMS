import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { RtcTokenBuilder, RtcRole } from "agora-token";

// Generate Agora RTC Token for live streaming
export async function POST(
  req: Request,
  { params }: { params: { courseId: string; liveSessionId: string } }
) {
  try {
    const user = await currentUser();

    if (!user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const course = await db.course.findUnique({
      where: { id: params.courseId },
      select: { userId: true, isFree: true },
    });

    if (!course) {
      return new NextResponse("Course not found", { status: 404 });
    }

    const isInstructor = course.userId === user.id;
    if (!isInstructor && !course.isFree) {
      const purchase = await db.purchase.findUnique({
        where: {
          userId_courseId: {
            userId: user.id,
            courseId: params.courseId,
          },
        },
        select: { paymentStatus: true },
      });
      if (!purchase || purchase.paymentStatus !== "completed") {
        return new NextResponse("Forbidden", { status: 403 });
      }
    }

    const body = await req.json().catch(() => ({}));
    const { channelName, role } = body || {};
    if (!channelName || typeof channelName !== "string") {
      return new NextResponse("Channel name is required", { status: 400 });
    }

    // Validate environment variables
    const appId = process.env.AGORA_APP_ID;
    const appCertificate = process.env.AGORA_APP_CERTIFICATE;

    if (!appId || !appCertificate) {
      console.error("Agora credentials not configured");
      return new NextResponse(
        "Streaming service not configured. Please contact administrator.",
        { status: 500 }
      );
    }

    // Set token expiration time (24 hours)
    const expirationTimeInSeconds = 3600 * 24;
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

    // Only the course instructor can request a publisher token
    const userRole =
      role === "publisher" && isInstructor
        ? RtcRole.PUBLISHER
        : RtcRole.SUBSCRIBER;

    // Use userId as the unique identifier
    const uid = 0; // 0 means Agora will assign a random UID

    // Build token with UID and account
    const token = RtcTokenBuilder.buildTokenWithUid(
      appId,
      appCertificate,
      channelName,
      uid,
      userRole,
      privilegeExpiredTs,
      privilegeExpiredTs
    );

    return NextResponse.json({
      token,
      appId,
      channelName,
      uid: user.id, // Return user ID for client
    });
  } catch (error) {
    console.log("[AGORA_TOKEN_GENERATION]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
