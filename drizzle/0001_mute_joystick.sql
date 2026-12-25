
CREATE TABLE "pickup_zones" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "name" text NOT NULL,
    "city" text NOT NULL,
    "boundary" jsonb NOT NULL,
    "active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "pickup_zones_name_unique" UNIQUE("name")
);

ALTER TABLE "rides"
DROP CONSTRAINT "rides_pickup_point_id_pickup_points_id_fk";

ALTER TABLE "rides"
ADD COLUMN "pickup_zone_id" uuid NOT NULL;

ALTER TABLE "rides"
ADD COLUMN "pickup_lat" double precision NOT NULL;

ALTER TABLE "rides"
ADD COLUMN "pickup_lng" double precision NOT NULL;

ALTER TABLE "rides"
ADD COLUMN "pickup_label" text NOT NULL;

ALTER TABLE "rides"
ADD CONSTRAINT "rides_pickup_zone_id_pickup_zones_id_fk"
FOREIGN KEY ("pickup_zone_id")
REFERENCES "public"."pickup_zones"("id");

ALTER TABLE "rides"
DROP COLUMN "pickup_point_id";

DROP TABLE "pickup_points";
