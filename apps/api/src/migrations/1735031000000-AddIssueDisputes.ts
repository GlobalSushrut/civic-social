import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIssueDisputes1735031000000 implements MigrationInterface {
  name = 'AddIssueDisputes1735031000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "issue_dispute" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "issueId" text NOT NULL,
        "openedByProfileId" uuid NOT NULL,
        "reason" text NOT NULL,
        "status" text NOT NULL DEFAULT 'open',
        "assignedToProfileId" uuid,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query('CREATE INDEX IF NOT EXISTS "IDX_issue_dispute_issueId" ON "issue_dispute" ("issueId")');
    await queryRunner.query('CREATE INDEX IF NOT EXISTS "IDX_issue_dispute_status" ON "issue_dispute" ("status")');

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "issue_dispute_evidence" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "disputeId" uuid NOT NULL,
        "submittedByProfileId" uuid NOT NULL,
        "kind" text NOT NULL DEFAULT 'link',
        "uri" text NOT NULL,
        "sha256" text,
        "metadata" jsonb NOT NULL DEFAULT '{}',
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "FK_issue_dispute_evidence_dispute" FOREIGN KEY ("disputeId") REFERENCES "issue_dispute" ("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query('CREATE INDEX IF NOT EXISTS "IDX_issue_dispute_evidence_disputeId" ON "issue_dispute_evidence" ("disputeId")');

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "issue_dispute_decision" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "disputeId" uuid NOT NULL,
        "decidedByProfileId" uuid NOT NULL,
        "decision" text NOT NULL DEFAULT 'uphold',
        "note" text,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "FK_issue_dispute_decision_dispute" FOREIGN KEY ("disputeId") REFERENCES "issue_dispute" ("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query('CREATE INDEX IF NOT EXISTS "IDX_issue_dispute_decision_disputeId" ON "issue_dispute_decision" ("disputeId")');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX IF EXISTS "IDX_issue_dispute_decision_disputeId"');
    await queryRunner.query('DROP TABLE IF EXISTS "issue_dispute_decision"');

    await queryRunner.query('DROP INDEX IF EXISTS "IDX_issue_dispute_evidence_disputeId"');
    await queryRunner.query('DROP TABLE IF EXISTS "issue_dispute_evidence"');

    await queryRunner.query('DROP INDEX IF EXISTS "IDX_issue_dispute_status"');
    await queryRunner.query('DROP INDEX IF EXISTS "IDX_issue_dispute_issueId"');
    await queryRunner.query('DROP TABLE IF EXISTS "issue_dispute"');
  }
}
