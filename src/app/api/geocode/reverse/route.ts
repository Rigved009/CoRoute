
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const coordinateSchema = z.object({
  lat: z.coerce.number().finite().min(-90).max(90),
  lon: z.coerce.number().finite().min(-180).max(180),
});

let lastRequestAt = 0;

export async function GET(request: NextRequest) {
  const parsed = coordinateSchema.safeParse({
    lat: request.nextUrl.searchParams.get("lat"),
    lon: request.nextUrl.searchParams.get("lon"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid coordinates." },
      { status: 400 }
    );
  }

  const now = Date.now();

  if (now - lastRequestAt < 1100) {
    return NextResponse.json(
      { error: "Please wait before requesting another address." },
      { status: 429 }
    );
  }

  lastRequestAt = now;

  try {
    const params = new URLSearchParams({
      lat: String(parsed.data.lat),
      lon: String(parsed.data.lon),
      format: "jsonv2",
      addressdetails: "1",
    });

    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?${params}`,
      {
        headers: {
          "User-Agent": "CoRoute/0.1",
          "Accept-Language": "en",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "Address service unavailable." },
        { status: 502 }
      );
    }

    const data = await response.json();

    if (!data.display_name) {
      return NextResponse.json(
        { error: "No address found for these coordinates." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      label: data.display_name,
      latitude: parsed.data.lat,
      longitude: parsed.data.lon,
    });
  } catch (error) {
    console.error("Reverse geocoding error:", error);

    return NextResponse.json(
      { error: "Unable to identify this location." },
      { status: 500 }
    );
  }
}
