
import { relations, sql } from "drizzle-orm";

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
  index,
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

// Users — existing table extended for authentication
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),

  emailVerified: boolean("email_verified")
    .default(false)
    .notNull(),

  image: text("image"),

  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

// Authentication sessions
export const session = pgTable(
  "session",
  {
    id: uuid("id")
      .default(sql`pg_catalog.gen_random_uuid()`)
      .primaryKey(),

    expiresAt: timestamp("expires_at").notNull(),

    token: text("token").notNull().unique(),

    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),

    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => [
    index("session_userId_idx").on(table.userId),
  ],
);

// Authentication accounts
export const account = pgTable(
  "account",
  {
    id: uuid("id")
      .default(sql`pg_catalog.gen_random_uuid()`)
      .primaryKey(),

    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),

    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),

    scope: text("scope"),
    password: text("password"),

    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("account_userId_idx").on(table.userId),
  ],
);

// Email verification and related verification tokens
export const verification = pgTable(
  "verification",
  {
    id: uuid("id")
      .default(sql`pg_catalog.gen_random_uuid()`)
      .primaryKey(),

    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),

    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("verification_identifier_idx").on(table.identifier),
  ],
);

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

  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull(),
});

// Student requests to join rides
// Student requests to join rides
export const rideRequests = pgTable("ride_requests", {
  id: uuid("id").defaultRandom().primaryKey(),

  rideId: uuid("ride_id")
    .notNull()
    .references(() => rides.id),

  studentId: uuid("student_id")
    .notNull()
    .references(() => users.id),

  seatsRequested: integer("seats_requested")
    .default(1)
    .notNull(),

  status: requestStatusEnum("status")
    .default("pending")
    .notNull(),

  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),
});

// Authentication relations
export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  users: one(users, {
    fields: [session.userId],
    references: [users.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  users: one(users, {
    fields: [account.userId],
    references: [users.id],
  }),
}));

// Messages exchanged within a ride group chat
export const chatMessages = pgTable(
  "chat_messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    rideId: uuid("ride_id")
      .notNull()
      .references(() => rides.id, { onDelete: "cascade" }),

    senderId: uuid("sender_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    message: text("message").notNull(),

    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("chat_messages_rideId_idx").on(table.rideId),
  ],
);
