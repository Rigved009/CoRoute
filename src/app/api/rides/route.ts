
import { NextResponse } from "next/server";

import { db } from "../../../db";
import { rides } from "../../../db/schema";
import { and, desc, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { auth } from "../../../lib/auth";
import { rideSchema } from "../../../lib/validations/ride";


export async function POST(request: Request) {
  try {
    // 1. Retrieve the current user's session
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    // 2. Reject unauthenticated requests
    if (!session) {
      return NextResponse.json(
        { error: "You must be logged in to publish a ride." },
        { status: 401 }
      );
    }

    // 3. Validate submitted ride details
    const body = await request.json();
    const validation = rideSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Invalid ride details.",
          details: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    // 4. Use the authenticated user's ID
    const hostId = session.user.id;

    // 5. Save the ride
    const [newRide] = await db
      .insert(rides)
      .values({
        hostId,
        ...validation.data,
      })
      .returning();

    return NextResponse.json(
      {
        message: "Ride published successfully.",
        ride: newRide,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Ride publishing error:", error);

    return NextResponse.json(
      { error: "Unable to publish ride. Please try again." },
      { status: 500 }
    );
  }
}





export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const date = searchParams.get("date");
    const mine = searchParams.get("mine") === "true";

    const conditions = [];

    // Personal ride history requires authentication
    if (mine) {
      const session = await auth.api.getSession({
        headers: await headers(),
      });

      if (!session) {
        return NextResponse.json(
          { error: "You must be logged in to view your rides." },
          { status: 401 }
        );
      }

      conditions.push(eq(rides.hostId, session.user.id));
    } else {
      // Public ride search only shows active rides
      conditions.push(eq(rides.status, "active"));
    }

    if (date) {
      conditions.push(eq(rides.departureDate, date));
    }

    const result = await db
      .select({
        id: rides.id,
        hostId: rides.hostId,

        pickupLat: rides.pickupLat,
        pickupLng: rides.pickupLng,
        pickupLabel: rides.pickupLabel,

        destinationText: rides.destinationText,
        destinationLat: rides.destinationLat,
        destinationLng: rides.destinationLng,

        departureDate: rides.departureDate,
        earliestTime: rides.earliestTime,
        latestTime: rides.latestTime,

        totalSeats: rides.totalSeats,
        totalFare: rides.totalFare,

        status: rides.status,
        createdAt: rides.createdAt,
      })
      .from(rides)
      .where(and(...conditions))
      .orderBy(desc(rides.createdAt));

    return NextResponse.json({
      rides: result,
    });
  } catch (error) {
    console.error("Ride retrieval error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve rides." },
      { status: 500 }
    );
  }
}

