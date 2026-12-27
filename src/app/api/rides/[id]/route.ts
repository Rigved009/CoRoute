
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "../../../../db";
import { rides, rideRequests } from "../../../../db/schema";
import { auth } from "../../../../lib/auth";
import { rideSchema } from "../../../../lib/validations/ride";


export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        // 1. Verify the user's session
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
        const { id } = await params;

        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
            return NextResponse.json(
                { error: "Invalid ride ID." },
                { status: 400 }
            );
        }

        // 3. Cancel only an active ride owned by this user
        const [cancelledRide] = await db
            .update(rides)
            .set({
                status: "cancelled",
                updatedAt: new Date(),
            })
            .where(
                and(
                    eq(rides.id, id),
                    eq(rides.hostId, session.user.id),
                    eq(rides.status, "active")
                )
            )
            .returning();

        if (!cancelledRide) {
            return NextResponse.json(
                { error: "Ride not found or cannot be cancelled." },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: "Ride cancelled successfully.",
            ride: cancelledRide,
        });
    } catch (error) {
        console.error("Ride cancellation error:", error);

        return NextResponse.json(
            { error: "Unable to cancel ride." },
            { status: 500 }
        );
    }
}


export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        // 1. Verify authentication
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return NextResponse.json(
                { error: "You must be logged in." },
                { status: 401 }
            );
        }

        // 2. Validate ride ID
        const { id } = await params;

        if (
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
        ) {
            return NextResponse.json(
                { error: "Invalid ride ID." },
                { status: 400 }
            );
        }

        // 3. Validate updated ride details
        const body = await request.json();
        const validation = rideSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: "Invalid ride details." },
                { status: 400 },
            );
        }

        // 4. Update only an active ride owned by this user
        const [updatedRide] = await db
            .update(rides)
            .set({
                ...validation.data,
                updatedAt: new Date(),
            })
            .where(
                and(
                    eq(rides.id, id),
                    eq(rides.hostId, session.user.id),
                    eq(rides.status, "active")
                )
            )
            .returning();

        if (!updatedRide) {
            return NextResponse.json(
                { error: "Ride not found or cannot be edited." },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: "Ride updated successfully.",
            ride: updatedRide,
        });
    } catch (error) {
        console.error("Ride update error:", error);

        return NextResponse.json(
            { error: "Unable to update ride." },
            { status: 500 }
        );
    }
}