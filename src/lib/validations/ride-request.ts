import { z } from "zod";

export const rideRequestSchema = z.object({
  seatsRequested: z
    .number()
    .int("Seats must be a whole number.")
    .min(1, "You must request at least 1 seat.")
    .max(7, "You cannot request more than 7 seats."),
});