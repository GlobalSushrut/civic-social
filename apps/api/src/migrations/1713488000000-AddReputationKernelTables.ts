import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddReputationKernelTables1713488000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create admin_reputation table
    await queryRunner.query(`
      CREATE TABLE "admin_reputation" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "userId" varchar NOT NULL,
        "trustScore" float NOT NULL DEFAULT 50,
        "confidence" float NOT NULL DEFAULT 0.1,
        "riskFlags" jsonb NOT NULL DEFAULT '{}',
        "approvalAccuracy" float NOT NULL DEFAULT 0,
        "disputeOutcomeScore" float NOT NULL DEFAULT 0,
        "responseTimeSLA" float NOT NULL DEFAULT 0,
        "evidenceQualityScore" float NOT NULL DEFAULT 0,
        "abusePenalty" float NOT NULL DEFAULT 0,
        "decisionsTotal" integer NOT NULL DEFAULT 0,
        "decisionsConfirmed" integer NOT NULL DEFAULT 0,
        "decisionsOverturned" integer NOT NULL DEFAULT 0,
        "disputesTotal" integer NOT NULL DEFAULT 0,
        "disputesUpheld" integer NOT NULL DEFAULT 0,
        "disputesOverturned" integer NOT NULL DEFAULT 0,
        "medianResponseTimeMs" float NOT NULL DEFAULT 0,
        "evidenceMetrics" jsonb NOT NULL DEFAULT '{"hasPhotoRate": 0, "hasLocationRate": 0, "hasContextRate": 0, "mlScore": 0}',
        "abuseFlags" jsonb NOT NULL DEFAULT '[]',
        "reputationBand" varchar NOT NULL DEFAULT 'B',
        "domainSpecificScores" jsonb NOT NULL DEFAULT '{}',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "lastCalculatedAt" TIMESTAMP,
        CONSTRAINT "UQ_admin_reputation_userId" UNIQUE ("userId")
      )
    `);

    // Create group_reputation table
    await queryRunner.query(`
      CREATE TABLE "group_reputation" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "groupId" varchar NOT NULL,
        "trustScore" float NOT NULL DEFAULT 50,
        "confidence" float NOT NULL DEFAULT 0.1,
        "riskFlags" jsonb NOT NULL DEFAULT '{}',
        "memberConfirmationRate" float NOT NULL DEFAULT 0,
        "disputeRate" float NOT NULL DEFAULT 0,
        "repeatOffenderRate" float NOT NULL DEFAULT 0,
        "moderatorDiversity" float NOT NULL DEFAULT 0,
        "stabilityScore" float NOT NULL DEFAULT 0,
        "postsTotal" integer NOT NULL DEFAULT 0,
        "postsConfirmed" integer NOT NULL DEFAULT 0,
        "disputesTotal" integer NOT NULL DEFAULT 0,
        "activeUsers" integer NOT NULL DEFAULT 0,
        "usersWithViolations" integer NOT NULL DEFAULT 0,
        "usersWithMultipleViolations" integer NOT NULL DEFAULT 0,
        "moderationDistribution" jsonb NOT NULL DEFAULT '{}',
        "ageInDays" integer NOT NULL DEFAULT 0,
        "membershipVariance" float NOT NULL DEFAULT 0,
        "reputationBand" varchar NOT NULL DEFAULT 'B',
        "contentHealthScore" jsonb NOT NULL DEFAULT '{"overall": 0, "memberConfirmation": 0, "disputeRate": 0, "repeatOffenders": 0}',
        "governanceScore" jsonb NOT NULL DEFAULT '{"overall": 0, "moderatorDiversity": 0, "stability": 0}',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "lastCalculatedAt" TIMESTAMP,
        CONSTRAINT "UQ_group_reputation_groupId" UNIQUE ("groupId")
      )
    `);

    // Create reputation_events table
    await queryRunner.query(`
      CREATE TABLE "reputation_events" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "entityId" varchar NOT NULL,
        "entityType" varchar NOT NULL,
        "eventType" varchar NOT NULL,
        "eventData" jsonb NOT NULL DEFAULT '{}',
        "weight" float NOT NULL DEFAULT 1.0,
        "scoreImpact" float,
        "timestamp" TIMESTAMP NOT NULL DEFAULT now()
      )
    `);

    // Create indexes
    await queryRunner.query(`CREATE INDEX "IDX_admin_reputation_userId" ON "admin_reputation" ("userId")`);
    await queryRunner.query(`CREATE INDEX "IDX_group_reputation_groupId" ON "group_reputation" ("groupId")`);
    await queryRunner.query(`CREATE INDEX "IDX_reputation_events_entityId" ON "reputation_events" ("entityId")`);
    await queryRunner.query(`CREATE INDEX "IDX_reputation_events_entityType" ON "reputation_events" ("entityType")`);
    await queryRunner.query(`CREATE INDEX "IDX_reputation_events_eventType" ON "reputation_events" ("eventType")`);
    await queryRunner.query(`CREATE INDEX "IDX_reputation_events_timestamp" ON "reputation_events" ("timestamp")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(`DROP INDEX "IDX_reputation_events_timestamp"`);
    await queryRunner.query(`DROP INDEX "IDX_reputation_events_eventType"`);
    await queryRunner.query(`DROP INDEX "IDX_reputation_events_entityType"`);
    await queryRunner.query(`DROP INDEX "IDX_reputation_events_entityId"`);
    await queryRunner.query(`DROP INDEX "IDX_group_reputation_groupId"`);
    await queryRunner.query(`DROP INDEX "IDX_admin_reputation_userId"`);

    // Drop tables
    await queryRunner.query(`DROP TABLE "reputation_events"`);
    await queryRunner.query(`DROP TABLE "group_reputation"`);
    await queryRunner.query(`DROP TABLE "admin_reputation"`);
  }
}
