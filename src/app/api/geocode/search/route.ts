
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const searchSchema = z.object({
  q: z.string().trim().min(3).max(120),
});

// Basic per-process throttle for the development server.
let lastRequestAt = 0;

export async function GET(request: NextRequest) {
  const parsed = searchSchema.safeParse({
    q: request.nextUrl.searchParams.get("q"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a search term with at least 3 characters." },
      { status: 400 }
    );
  }

  const now = Date.now();

  if (now - lastRequestAt < 1100) {
    return NextResponse.json(
      { error: "Please wait before searching again." },
      { status: 429 }
    );
  }

  lastRequestAt = now;

  try {
    const params = new URLSearchParams({
      q: parsed.data.q,
      format: "jsonv2",
      limit: "5",
      addressdetails: "1",
    });

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?${params}`,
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
        { error: "The location search service is unavailable." },
        { status: 502 }
      );
    }

    const data = await response.json();

    const results = data.map(
      (place: {
        place_id: number;
        display_name: string;
        lat: string;
        lon: string;
      }) => ({
        placeId: place.place_id,
        displayName: place.display_name,
        latitude: Number(place.lat),
        longitude: Number(place.lon),
      })
    );

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Geocoding search error:", error);

    return NextResponse.json(
      { error: "Unable to search for this location." },
      { status: 500 }
    );
  }
}
