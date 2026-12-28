import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { z } from "zod";

import { db } from "../../../../../db";
import { rides, rideRequests, users } from "../../../../../db/schema";
import { auth } from "../../../../../lib/auth";


export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        // 1. Authenticate the user
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return NextResponse.json(
                { error: "You must be logged in." },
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

        // 3. Find the ride
        const [ride] = await db
            .select({
                id: rides.id,
                hostId: rides.hostId,
                status: rides.status,
            })
            .from(rides)
            .where(eq(rides.id, rideId))
            .limit(1);

        if (!ride) {
            return NextResponse.json(
                { error: "Ride not found." },
                { status: 404 }
            );
        }

        // 4. Check whether the user is the host
        const isHost = ride.hostId === session.user.id;

        // 5. Check whether the user has an approved booking
        const [approvedRequest] = await db
            .select({ id: rideRequests.id })
            .from(rideRequests)
            .where(
                and(
                    eq(rideRequests.rideId, rideId),
                    eq(rideRequests.studentId, session.user.id),
                    eq(rideRequests.status, "approved")
                )
            )
            .limit(1);

        const isApprovedParticipant = Boolean(approvedRequest);

        if (!isHost && !isApprovedParticipant) {
            return NextResponse.json(
                { error: "You are not authorized to view participant details." },
                { status: 403 }
            );
        }

        // 6. Retrieve the host's contact details
        const [host] = await db
            .select({
                id: users.id,
                name: users.name,
                email: users.email,
            })
            .from(users)
            .where(eq(users.id, ride.hostId))
            .limit(1);

        // 7. Retrieve approved participants
        const participants = await db
            .select({
                id: users.id,
                name: users.name,
                email: users.email,
                seatsRequested: rideRequests.seatsRequested,
            })
            .from(rideRequests)
            .innerJoin(users, eq(rideRequests.studentId, users.id))
            .where(
                and(
                    eq(rideRequests.rideId, rideId),
                    eq(rideRequests.status, "approved")
                )
            );

        // 8. Return authorized participant information
        return NextResponse.json({
            host: host
                ? {
                    id: host.id,
                    name: host.name,
                    email: host.email,
                }
                : null,
            participants,
        });

    } catch (error) {
        console.error("Participants fetch error:", error);

        return NextResponse.json(
            { error: "Unable to fetch ride participants." },
            { status: 500 }
        );
    }
}