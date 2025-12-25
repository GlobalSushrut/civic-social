import { MigrationInterface, QueryRunner } from 'typeorm';

export class EnablePostgisAndGeoInfra1735030000000 implements MigrationInterface {
  name = 'EnablePostgisAndGeoInfra1735030000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "postgis"');
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto"');

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "user_location" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "profileId" uuid NOT NULL,
        "location" geography(Point,4326) NOT NULL,
        "accuracyMeters" double precision,
        "altitudeMeters" double precision,
        "headingDegrees" double precision,
        "speedMps" double precision,
        "source" text,
        "deviceId" text,
        "recordedAt" timestamptz,
        "privacyLevel" text NOT NULL DEFAULT 'precise',
        "expiresAt" timestamptz,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query('CREATE UNIQUE INDEX IF NOT EXISTS "IDX_user_location_profileId" ON "user_location" ("profileId")');
    await queryRunner.query('CREATE INDEX IF NOT EXISTS "IDX_user_location_location" ON "user_location" USING GIST ("location")');
    await queryRunner.query('CREATE INDEX IF NOT EXISTS "IDX_user_location_privacyLevel" ON "user_location" ("privacyLevel")');
    await queryRunner.query('CREATE INDEX IF NOT EXISTS "IDX_user_location_expiresAt" ON "user_location" ("expiresAt")');

    await queryRunner.query('ALTER TABLE "issues" ADD COLUMN IF NOT EXISTS "location" geography(Point,4326)');
    await queryRunner.query('CREATE INDEX IF NOT EXISTS "IDX_issues_location" ON "issues" USING GIST ("location")');

    await queryRunner.query(`
      UPDATE "issues"
      SET "location" = ST_SetSRID(ST_MakePoint("longitude", "latitude"), 4326)::geography
      WHERE "location" IS NULL AND "latitude" IS NOT NULL AND "longitude" IS NOT NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX IF EXISTS "IDX_issues_location"');
    await queryRunner.query('ALTER TABLE "issues" DROP COLUMN IF EXISTS "location"');

    await queryRunner.query('DROP INDEX IF EXISTS "IDX_user_location_expiresAt"');
    await queryRunner.query('DROP INDEX IF EXISTS "IDX_user_location_privacyLevel"');
    await queryRunner.query('DROP INDEX IF EXISTS "IDX_user_location_location"');
    await queryRunner.query('DROP INDEX IF EXISTS "IDX_user_location_profileId"');
    await queryRunner.query('DROP TABLE IF EXISTS "user_location"');
  }
}
