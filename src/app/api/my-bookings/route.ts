import { NextResponse } from "next/server";
import { eq, desc } from "drizzle-orm";
import { headers } from "next/headers";

import { db } from "../../../db";
import { rides, rideRequests, users } from "../../../db/schema";
import { auth } from "../../../lib/auth";

export async function GET() {
  try {
    // 1. Authenticate the student
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 }
      );
    }

    // 2. Retrieve the student's booking requests
    const bookings = await db
      .select({
        requestId: rideRequests.id,
        seatsRequested: rideRequests.seatsRequested,
        bookingStatus: rideRequests.status,
        requestedAt: rideRequests.createdAt,

        rideId: rides.id,
        pickupLabel: rides.pickupLabel,
        destinationText: rides.destinationText,
        departureDate: rides.departureDate,
        earliestTime: rides.earliestTime,
        latestTime: rides.latestTime,
        totalFare: rides.totalFare,
        totalSeats: rides.totalSeats,
        rideStatus: rides.status,

        hostId: users.id,
        hostName: users.name,
      })
      .from(rideRequests)
      .innerJoin(rides, eq(rideRequests.rideId, rides.id))
      .innerJoin(users, eq(rides.hostId, users.id))
      .where(eq(rideRequests.studentId, session.user.id))
      .orderBy(desc(rideRequests.createdAt));

    // 3. Return booking history
    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("Student bookings retrieval error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve your bookings." },
      { status: 500 }
    );
  }
}