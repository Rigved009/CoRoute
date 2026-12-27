
import { z } from "zod";

export const rideSchema = z
  .object({
    pickupLat: z.number().min(-90).max(90),
    pickupLng: z.number().min(-180).max(180),
    pickupLabel: z.string().trim().min(3).max(300),

    destinationText: z.string().trim().min(2).max(300),
    destinationLat: z.number().min(-90).max(90),
    destinationLng: z.number().min(-180).max(180),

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
