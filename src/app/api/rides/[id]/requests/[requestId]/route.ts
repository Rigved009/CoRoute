
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { z } from "zod";

import { transactionDb } from "../../../../../../db/transaction";
import { rides, rideRequests } from "../../../../../../db/schema";
import { auth } from "../../../../../../lib/auth";

const decisionSchema = z.object({
    status: z.enum(["approved", "declined"]),
});

export async function PATCH(
    request: Request,
    { params }: {
        params: Promise<{ id: string; requestId: string }>;
    }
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

        // 2. Validate route IDs
        const { id: rideId, requestId } = await params;

        if (
            !z.string().uuid().safeParse(rideId).success ||
            !z.string().uuid().safeParse(requestId).success
        ) {
            return NextResponse.json(
                { error: "Invalid ride or request ID." },
                { status: 400 }
            );
        }

        // 3. Validate the host's decision
        const body = await request.json();
        const validation = decisionSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: "Invalid request decision." },
                { status: 400 }
            );
        }

        const decision = validation.data.status;
        const hostId = session.user.id;

        // 4. Perform the approval operation transactionally
        return await transactionDb.transaction(async (tx) => {

            // Lock the ride row to serialize approval operations
            const [ride] = await tx
                .select({
                    id: rides.id,
                    totalSeats: rides.totalSeats,
                    status: rides.status,
                })
                .from(rides)
                .where(
                    and(
                        eq(rides.id, rideId),
                        eq(rides.hostId, hostId)
                    )
                )
                .for("update");

            if (!ride) {
                return NextResponse.json(
                    { error: "Ride not found or you are not its host." },
                    { status: 404 }
                );
            }

            if (ride.status !== "active") {
                return NextResponse.json(
                    { error: "This ride is no longer active." },
                    { status: 409 }
                );
            }

            // 5. Find the booking request
            const [bookingRequest] = await tx
                .select()
                .from(rideRequests)
                .where(
                    and(
                        eq(rideRequests.id, requestId),
                        eq(rideRequests.rideId, rideId)
                    )
                )
                .limit(1);

            if (!bookingRequest) {
                return NextResponse.json(
                    { error: "Booking request not found." },
                    { status: 404 }
                );
            }

            if (bookingRequest.status !== "pending") {
                return NextResponse.json(
                    { error: "This request has already been processed." },
                    { status: 409 }
                );
            }

            // 6. Check capacity when approving
            if (decision === "approved") {
                const approvedRequests = await tx
                    .select({
                        seatsRequested: rideRequests.seatsRequested,
                    })
                    .from(rideRequests)
                    .where(
                        and(
                            eq(rideRequests.rideId, rideId),
                            eq(rideRequests.status, "approved")
                        )
                    );

                const occupiedSeats = approvedRequests.reduce(
                    (total, item) => total + item.seatsRequested,
                    0
                );

                const availableSeats = ride.totalSeats - occupiedSeats;

                if (bookingRequest.seatsRequested > availableSeats) {
                    return NextResponse.json(
                        {
                            error: "Not enough seats available.",
                            availableSeats,
                        },
                        { status: 409 }
                    );
                }
            }

            // 7. Update the request
            const [updatedRequest] = await tx
                .update(rideRequests)
                .set({ status: decision })
                .where(eq(rideRequests.id, requestId))
                .returning();

            return NextResponse.json({
                message:
                    decision === "approved"
                        ? "Booking request approved."
                        : "Booking request declined.",
                request: updatedRequest,
            });
        });

    } catch (error) {
        console.error("Booking decision error:", error);

        return NextResponse.json(
            { error: "Unable to process booking decision." },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: Request,
    { params }: {
        params: Promise<{ id: string; requestId: string }>;
    }
) {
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

        // 2. Validate route IDs
        const { id: rideId, requestId } = await params;

        if (
            !z.string().uuid().safeParse(rideId).success ||
            !z.string().uuid().safeParse(requestId).success
        ) {
            return NextResponse.json(
                { error: "Invalid ride or request ID." },
                { status: 400 }
            );
        }

        const studentId = session.user.id;

        // 3. Perform cancellation transactionally
        return await transactionDb.transaction(async (tx) => {

            // Lock the ride row to prevent conflicts with host approval
            const [ride] = await tx
                .select({ id: rides.id })
                .from(rides)
                .where(eq(rides.id, rideId))
                .for("update");

            if (!ride) {
                return NextResponse.json(
                    { error: "Ride not found." },
                    { status: 404 }
                );
            }

            // 4. Verify that this request belongs to the student
            const [bookingRequest] = await tx
                .select()
                .from(rideRequests)
                .where(
                    and(
                        eq(rideRequests.id, requestId),
                        eq(rideRequests.rideId, rideId),
                        eq(rideRequests.studentId, studentId)
                    )
                )
                .limit(1);

            if (!bookingRequest) {
                return NextResponse.json(
                    { error: "Booking request not found." },
                    { status: 404 }
                );
            }

            // 5. Only pending or approved requests can be cancelled
            if (
                bookingRequest.status !== "pending" &&
                bookingRequest.status !== "approved"
            ) {
                return NextResponse.json(
                    { error: "This booking cannot be cancelled." },
                    { status: 409 }
                );
            }

            // 6. Update booking status
            const [updatedRequest] = await tx
                .update(rideRequests)
                .set({ status: "cancelled" })
                .where(eq(rideRequests.id, requestId))
                .returning();

            return NextResponse.json({
                message: "Booking cancelled successfully.",
                request: updatedRequest,
            });
        });

    } catch (error) {
        console.error("Booking cancellation error:", error);

        return NextResponse.json(
            { error: "Unable to cancel booking." },
            { status: 500 }
        );
    }
}
