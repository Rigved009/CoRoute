
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const pickupSchema = z.object({
  latitude: z.number().finite().min(-90).max(90),
  longitude: z.number().finite().min(-180).max(180),
});

export async function POST(request: NextRequest) {
  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          valid: false,
          reason: "Request body must contain valid JSON.",
        },
        { status: 400 }
      );
    }

    const parsed = pickupSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          valid: false,
          reason: "Invalid coordinates.",
          errors: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      valid: true,
      coordinates: {
        latitude: parsed.data.latitude,
        longitude: parsed.data.longitude,
      },
    });
  } catch (error) {
    console.error("Pickup validation error:", error);

    return NextResponse.json(
      {
        valid: false,
        reason: "Unable to validate pickup location.",
      },
      { status: 500 }
    );
  }
}
