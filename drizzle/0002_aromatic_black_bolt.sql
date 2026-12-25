ALTER TABLE "rides"
DROP CONSTRAINT "rides_pickup_zone_id_pickup_zones_id_fk";

DROP TABLE "pickup_zones";

ALTER TABLE "rides"
DROP COLUMN "pickup_zone_id";