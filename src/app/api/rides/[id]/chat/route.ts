import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { z } from "zod";

import { db } from "../../../../../db";
import {
  rides,
  rideRequests,
  chatMessages,
  users,
} from "../../../../../db/schema";
import { auth } from "../../../../../lib/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 }
      );
    }

    const { id: rideId } = await params;

    const ride = await db.query.rides.findFirst({
      where: eq(rides.id, rideId),
      columns: {
        id: true,
        hostId: true,
      },
    });

    if (!ride) {
      return NextResponse.json(
        { error: "Ride not found." },
        { status: 404 }
      );
    }

    const isHost = ride.hostId === session.user.id;

    const approvedRequest = await db.query.rideRequests.findFirst({
      where: and(
        eq(rideRequests.rideId, rideId),
        eq(rideRequests.studentId, session.user.id),
        eq(rideRequests.status, "approved")
      ),
    });

    if (!isHost && !approvedRequest) {
      return NextResponse.json(
        { error: "You are not allowed to access this chat." },
        { status: 403 }
      );
    }

    const messages = await db
      .select({
        id: chatMessages.id,
        message: chatMessages.message,
        createdAt: chatMessages.createdAt,
        senderId: chatMessages.senderId,
        senderName: users.name,
      })
      .from(chatMessages)
      .innerJoin(users, eq(chatMessages.senderId, users.id))
      .where(eq(chatMessages.rideId, rideId))
      .orderBy(desc(chatMessages.createdAt));

    return NextResponse.json({ messages: messages.reverse() });
  } catch (error) {
    console.error("GET chat messages error:", error);

    return NextResponse.json(
      { error: "Failed to load chat messages." },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 }
      );
    }

    const { id: rideId } = await params;

    const body = await request.json();

    const messageSchema = z.object({
      message: z.string().trim().min(1).max(2000),
    });

    const parsed = messageSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Message must contain 1–2000 characters." },
        { status: 400 }
      );
    }

    const ride = await db.query.rides.findFirst({
      where: eq(rides.id, rideId),
      columns: {
        id: true,
        hostId: true,
      },
    });

    if (!ride) {
      return NextResponse.json(
        { error: "Ride not found." },
        { status: 404 }
      );
    }

    const isHost = ride.hostId === session.user.id;

    const approvedRequest = await db.query.rideRequests.findFirst({
      where: and(
        eq(rideRequests.rideId, rideId),
        eq(rideRequests.studentId, session.user.id),
        eq(rideRequests.status, "approved")
      ),
    });

    if (!isHost && !approvedRequest) {
      return NextResponse.json(
        { error: "You are not allowed to send messages in this chat." },
        { status: 403 }
      );
    }

    const [newMessage] = await db
      .insert(chatMessages)
      .values({
        rideId,
        senderId: session.user.id,
        message: parsed.data.message,
      })
      .returning();

    return NextResponse.json(
      { message: newMessage },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST chat message error:", error);

    return NextResponse.json(
      { error: "Failed to send message." },
      { status: 500 }
    );
  }
}