import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddReputationDimensionsAndContext1713488100000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create reputation_dimension table
    await queryRunner.query(`
      CREATE TABLE "reputation_dimension" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "code" varchar NOT NULL,
        "name" varchar NOT NULL,
        "description" text,
        "domain" varchar NOT NULL,
        "entityType" varchar NOT NULL,
        "formula" varchar,
        "defaultWeight" float NOT NULL DEFAULT 1.0,
        "minValue" float NOT NULL DEFAULT 0,
        "maxValue" float NOT NULL DEFAULT 100,
        "isActive" boolean NOT NULL DEFAULT true,
        "isCore" boolean NOT NULL DEFAULT false,
        "relevantEventTypes" jsonb NOT NULL DEFAULT '[]',
        "config" jsonb NOT NULL DEFAULT '{}',
        "tags" text NOT NULL DEFAULT '',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_reputation_dimension_code" UNIQUE ("code")
      )
    `);

    // Create entity_dimension table
    await queryRunner.query(`
      CREATE TABLE "entity_dimension" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "entityId" varchar NOT NULL,
        "entityType" varchar NOT NULL,
        "dimensionId" uuid NOT NULL,
        "customWeight" float,
        "value" float NOT NULL DEFAULT 0,
        "confidence" float NOT NULL DEFAULT 0.1,
        "isEnabled" boolean NOT NULL DEFAULT true,
        "customConfig" jsonb NOT NULL DEFAULT '{}',
        "lastCalculatedAt" TIMESTAMP,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_entity_dimension" UNIQUE ("entityId", "entityType", "dimensionId"),
        CONSTRAINT "FK_entity_dimension_dimension" FOREIGN KEY ("dimensionId") REFERENCES "reputation_dimension" ("id") ON DELETE CASCADE
      )
    `);

    // Create reputation_context table
    await queryRunner.query(`
      CREATE TABLE "reputation_context" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "code" varchar NOT NULL,
        "name" varchar NOT NULL,
        "description" text,
        "contextType" varchar NOT NULL,
        "parentContextId" uuid,
        "parameters" jsonb NOT NULL DEFAULT '{}',
        "dimensionWeights" jsonb NOT NULL DEFAULT '{}',
        "baselineAdjustments" jsonb NOT NULL DEFAULT '{}',
        "detectionRules" jsonb NOT NULL DEFAULT '[]',
        "isActive" boolean NOT NULL DEFAULT true,
        "tags" text NOT NULL DEFAULT '',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_reputation_context_code" UNIQUE ("code"),
        CONSTRAINT "FK_reputation_context_parent" FOREIGN KEY ("parentContextId") REFERENCES "reputation_context" ("id") ON DELETE SET NULL
      )
    `);

    // Create indexes
    await queryRunner.query(`CREATE INDEX "IDX_reputation_dimension_code" ON "reputation_dimension" ("code")`);
    await queryRunner.query(`CREATE INDEX "IDX_reputation_dimension_domain" ON "reputation_dimension" ("domain")`);
    await queryRunner.query(`CREATE INDEX "IDX_reputation_dimension_entityType" ON "reputation_dimension" ("entityType")`);
    await queryRunner.query(`CREATE INDEX "IDX_entity_dimension_entityId" ON "entity_dimension" ("entityId")`);
    await queryRunner.query(`CREATE INDEX "IDX_entity_dimension_entityType" ON "entity_dimension" ("entityType")`);
    await queryRunner.query(`CREATE INDEX "IDX_entity_dimension_dimensionId" ON "entity_dimension" ("dimensionId")`);
    await queryRunner.query(`CREATE INDEX "IDX_reputation_context_code" ON "reputation_context" ("code")`);
    await queryRunner.query(`CREATE INDEX "IDX_reputation_context_contextType" ON "reputation_context" ("contextType")`);
    await queryRunner.query(`CREATE INDEX "IDX_reputation_context_parentContextId" ON "reputation_context" ("parentContextId")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(`DROP INDEX "IDX_reputation_context_parentContextId"`);
    await queryRunner.query(`DROP INDEX "IDX_reputation_context_contextType"`);
    await queryRunner.query(`DROP INDEX "IDX_reputation_context_code"`);
    await queryRunner.query(`DROP INDEX "IDX_entity_dimension_dimensionId"`);
    await queryRunner.query(`DROP INDEX "IDX_entity_dimension_entityType"`);
    await queryRunner.query(`DROP INDEX "IDX_entity_dimension_entityId"`);
    await queryRunner.query(`DROP INDEX "IDX_reputation_dimension_entityType"`);
    await queryRunner.query(`DROP INDEX "IDX_reputation_dimension_domain"`);
    await queryRunner.query(`DROP INDEX "IDX_reputation_dimension_code"`);

    // Drop tables
    await queryRunner.query(`DROP TABLE "reputation_context"`);
    await queryRunner.query(`DROP TABLE "entity_dimension"`);
    await queryRunner.query(`DROP TABLE "reputation_dimension"`);
  }
}
