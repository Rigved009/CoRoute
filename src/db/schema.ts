
import {
    pgTable,
    pgEnum,
    text,
    integer,
    date,
    time,
    timestamp,
    boolean,
    uuid,
    doublePrecision,
    jsonb,
} from "drizzle-orm/pg-core";


type Position = [number, number];

type ZoneBoundary = {
    type: "Polygon";
    coordinates: Position[][];
};


// Ride publication status
export const rideStatusEnum = pgEnum("ride_status", [
    "active",
    "cancelled",
    "completed",
]);

// Seat request status
export const requestStatusEnum = pgEnum("request_status", [
    "pending",
    "approved",
    "declined",
    "cancelled",
]);

// Student accounts
export const users = pgTable("users", {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});


// Recognised destination landmarks
export const landmarks = pgTable("landmarks", {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    city: text("city").notNull(),
    aliases: text("aliases").array().default([]).notNull(),
});

// Published rides
export const rides = pgTable("rides", {
    id: uuid("id").defaultRandom().primaryKey(),

    hostId: uuid("host_id")
        .notNull()
        .references(() => users.id),

    pickupLat: doublePrecision("pickup_lat").notNull(),
    pickupLng: doublePrecision("pickup_lng").notNull(),
    pickupLabel: text("pickup_label").notNull(),

    destinationLandmarkId: uuid("destination_landmark_id")
        .references(() => landmarks.id),

    destinationText: text("destination_text").notNull(),

    destinationLat: doublePrecision("destination_lat"),
    destinationLng: doublePrecision("destination_lng"),
    
    departureDate: date("departure_date").notNull(),
    earliestTime: time("earliest_time").notNull(),
    latestTime: time("latest_time").notNull(),

    totalSeats: integer("total_seats").notNull(),
    totalFare: integer("total_fare").notNull(),

    status: rideStatusEnum("status")
        .default("active")
        .notNull(),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Student requests to join rides
export const rideRequests = pgTable("ride_requests", {
    id: uuid("id").defaultRandom().primaryKey(),

    rideId: uuid("ride_id")
        .notNull()
        .references(() => rides.id),

    studentId: uuid("student_id")
        .notNull()
        .references(() => users.id),

    status: requestStatusEnum("status")
        .default("pending")
        .notNull(),

    createdAt: timestamp("created_at").defaultNow().notNull(),
});
