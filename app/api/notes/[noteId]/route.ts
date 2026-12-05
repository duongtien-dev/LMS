import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export async function PATCH(
  req: Request,
  { params }: { params: { noteId: string } }
) {
  try {
    const user = await currentUser();
    if (!user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    const note = await db.note.findUnique({
      where: {
        id: params.noteId,
      },
    });

    if (!note) {
      return new NextResponse("Note not found", { status: 404 });
    }

    // Increment download count
    const updatedNote = await db.note.update({
      where: {
        id: params.noteId,
      },
      data: {
        downloads: note.downloads + 1,
      },
    });

    return NextResponse.json(updatedNote);
  } catch (error) {
    console.log("[NOTE_DOWNLOAD]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { noteId: string } }
) {
  try {
    const user = await currentUser();
    if (!user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const note = await db.note.findUnique({
      where: {
        id: params.noteId,
      },
    });

    if (!note) {
      return new NextResponse("Note not found", { status: 404 });
    }

    if (note.teacherId !== user.id && user.role !== "ADMIN") {
      return new NextResponse("Forbidden", { status: 403 });
    }

    await db.note.delete({
      where: {
        id: params.noteId,
      },
    });

    return new NextResponse("Deleted", { status: 200 });
  } catch (error) {
    console.log("[NOTE_DELETE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
