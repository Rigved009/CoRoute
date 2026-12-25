
import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "../../../db";
import { rides } from "../../../db/schema";
import { getDevHostId } from "../../../db/dev-host";

const rideSchema = z
  .object({
    pickupLat: z.number().min(-90).max(90),
    pickupLng: z.number().min(-180).max(180),
    pickupLabel: z.string().trim().min(3).max(300),

    destinationText: z.string().trim().min(2).max(150),

    departureDate: z.string().date(),
    earliestTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    latestTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),

    totalSeats: z.number().int().min(1).max(7),
    totalFare: z.number().int().min(1).max(100000),
  })
  .refine(
    (data) => data.earliestTime <= data.latestTime,
    {
      message: "Latest departure must be after earliest departure.",
      path: ["latestTime"],
    }
  );

export async function POST(request: Request) {
  try {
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

    const hostId = await getDevHostId();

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
