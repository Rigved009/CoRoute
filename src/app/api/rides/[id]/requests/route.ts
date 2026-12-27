
import { NextResponse } from "next/server";
import { and, eq, inArray, desc} from "drizzle-orm";
import { headers } from "next/headers";
import { z } from "zod";

import { db } from "../../../../../db";
import { rides, rideRequests, users} from "../../../../../db/schema";
import { auth } from "../../../../../lib/auth";
import { rideRequestSchema } from "../../../../../lib/validations/ride-request";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Authenticate the student
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "You must be logged in to request a ride." },
        { status: 401 }
      );
    }

    // 2. Validate the ride ID
    const { id: rideId } = await params;

    if (!z.string().uuid().safeParse(rideId).success) {
      return NextResponse.json(
        { error: "Invalid ride ID." },
        { status: 400 }
      );
    }

    // 3. Validate the requested seats
    const body = await request.json();
    const validation = rideRequestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Invalid seat request.",
          details: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const studentId = session.user.id;
    const { seatsRequested } = validation.data;

    // 4. Find the ride
    const [ride] = await db
      .select({
        id: rides.id,
        hostId: rides.hostId,
        totalSeats: rides.totalSeats,
        status: rides.status,
      })
      .from(rides)
      .where(eq(rides.id, rideId))
      .limit(1);

    if (!ride || ride.status !== "active") {
      return NextResponse.json(
        { error: "This ride is unavailable." },
        { status: 404 }
      );
    }

    // 5. Prevent the host from requesting their own ride
    if (ride.hostId === studentId) {
      return NextResponse.json(
        { error: "You cannot request your own ride." },
        { status: 403 }
      );
    }

    // 6. A request cannot exceed the ride's total capacity
    if (seatsRequested > ride.totalSeats) {
      return NextResponse.json(
        { error: "Requested seats exceed the ride's total capacity." },
        { status: 400 }
      );
    }

    // 7. Prevent duplicate pending or approved requests
    const [existingRequest] = await db
      .select({ id: rideRequests.id })
      .from(rideRequests)
      .where(
        and(
          eq(rideRequests.rideId, rideId),
          eq(rideRequests.studentId, studentId),
          inArray(rideRequests.status, ["pending", "approved"])
        )
      )
      .limit(1);

    if (existingRequest) {
      return NextResponse.json(
        { error: "You already have an active request for this ride." },
        { status: 409 }
      );
    }

    // 8. Create the booking request
    const [newRequest] = await db
      .insert(rideRequests)
      .values({
        rideId,
        studentId,
        seatsRequested,
      })
      .returning();

    return NextResponse.json(
      {
        message: "Ride request submitted successfully.",
        request: newRequest,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Ride request error:", error);

    return NextResponse.json(
      { error: "Unable to submit ride request." },
      { status: 500 }
    );
  }
}


export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Authenticate the host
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

    if (!z.string().uuid().safeParse(rideId).success) {
      return NextResponse.json(
        { error: "Invalid ride ID." },
        { status: 400 }
      );
    }

    // 2. Verify ride ownership
    const [ride] = await db
      .select({
        id: rides.id,
        totalSeats: rides.totalSeats,
        hostId: rides.hostId,
      })
      .from(rides)
      .where(
        and(
          eq(rides.id, rideId),
          eq(rides.hostId, session.user.id)
        )
      )
      .limit(1);

    if (!ride) {
      return NextResponse.json(
        { error: "Ride not found or you are not its host." },
        { status: 404 }
      );
    }

    // 3. Fetch requests with student details
    const requests = await db
      .select({
        id: rideRequests.id,
        studentId: rideRequests.studentId,
        studentName: users.name,
        seatsRequested: rideRequests.seatsRequested,
        status: rideRequests.status,
        createdAt: rideRequests.createdAt,
      })
      .from(rideRequests)
      .innerJoin(users, eq(rideRequests.studentId, users.id))
      .where(eq(rideRequests.rideId, rideId))
      .orderBy(desc(rideRequests.createdAt));

    // 4. Calculate occupied and available seats
    const approvedRequests = requests.filter(
      (item) => item.status === "approved"
    );

    const occupiedSeats = approvedRequests.reduce(
      (total, item) => total + item.seatsRequested,
      0
    );

    return NextResponse.json({
      requests,
      totalSeats: ride.totalSeats,
      occupiedSeats,
      availableSeats: ride.totalSeats - occupiedSeats,
    });

  } catch (error) {
    console.error("Request retrieval error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve booking requests." },
      { status: 500 }
    );
  }
}
