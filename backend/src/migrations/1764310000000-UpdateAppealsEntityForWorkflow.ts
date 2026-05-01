import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateAppealsEntityForWorkflow1764310000000 implements MigrationInterface {
    name = 'UpdateAppealsEntityForWorkflow1764310000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Update status default
        await queryRunner.query(`ALTER TABLE "appeals" ALTER COLUMN "status" SET DEFAULT 'pending-hod-feedback'`);

        // Add HOD feedback fields
        await queryRunner.query(`ALTER TABLE "appeals" ADD "hodFeedback" text`);
        await queryRunner.query(`ALTER TABLE "appeals" ADD "hodFeedbackById" uuid`);
        await queryRunner.query(`ALTER TABLE "appeals" ADD "hodFeedbackAt" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "appeals" ADD CONSTRAINT "FK_appeals_hodFeedbackBy" FOREIGN KEY ("hodFeedbackById") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);

        // Add Dean decision fields
        await queryRunner.query(`ALTER TABLE "appeals" ADD "deanDecision" text`);
        await queryRunner.query(`ALTER TABLE "appeals" ADD "deanAction" varchar`);
        await queryRunner.query(`ALTER TABLE "appeals" ADD "deanDecidedById" uuid`);
        await queryRunner.query(`ALTER TABLE "appeals" ADD "deanDecidedAt" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "appeals" ADD CONSTRAINT "FK_appeals_deanDecidedBy" FOREIGN KEY ("deanDecidedById") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);

        // Add HOD agreement fields
        await queryRunner.query(`ALTER TABLE "appeals" ADD "hodAgreedWithDean" boolean`);
        await queryRunner.query(`ALTER TABLE "appeals" ADD "hodAgreementComments" text`);
        await queryRunner.query(`ALTER TABLE "appeals" ADD "hodAgreedById" uuid`);
        await queryRunner.query(`ALTER TABLE "appeals" ADD "hodAgreedAt" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "appeals" ADD CONSTRAINT "FK_appeals_hodAgreedBy" FOREIGN KEY ("hodAgreedById") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);

        // Add final decision fields
        await queryRunner.query(`ALTER TABLE "appeals" ADD "finalDecisionJustification" text`);

        // Remove old fields
        await queryRunner.query(`ALTER TABLE "appeals" DROP COLUMN "decisionJustification"`);
        await queryRunner.query(`ALTER TABLE "appeals" DROP COLUMN "decidedById"`);
        await queryRunner.query(`ALTER TABLE "appeals" DROP COLUMN "decidedAt"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Add back old fields
        await queryRunner.query(`ALTER TABLE "appeals" ADD "decisionJustification" text`);
        await queryRunner.query(`ALTER TABLE "appeals" ADD "decidedById" uuid`);
        await queryRunner.query(`ALTER TABLE "appeals" ADD "decidedAt" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "appeals" ADD CONSTRAINT "FK_appeals_decidedBy" FOREIGN KEY ("decidedById") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);

        // Remove new fields
        await queryRunner.query(`ALTER TABLE "appeals" DROP CONSTRAINT "FK_appeals_hodAgreedBy"`);
        await queryRunner.query(`ALTER TABLE "appeals" DROP COLUMN "hodAgreedAt"`);
        await queryRunner.query(`ALTER TABLE "appeals" DROP COLUMN "hodAgreedById"`);
        await queryRunner.query(`ALTER TABLE "appeals" DROP COLUMN "hodAgreementComments"`);
        await queryRunner.query(`ALTER TABLE "appeals" DROP COLUMN "hodAgreedWithDean"`);

        await queryRunner.query(`ALTER TABLE "appeals" DROP CONSTRAINT "FK_appeals_deanDecidedBy"`);
        await queryRunner.query(`ALTER TABLE "appeals" DROP COLUMN "deanDecidedAt"`);
        await queryRunner.query(`ALTER TABLE "appeals" DROP COLUMN "deanDecidedById"`);
        await queryRunner.query(`ALTER TABLE "appeals" DROP COLUMN "deanAction"`);
        await queryRunner.query(`ALTER TABLE "appeals" DROP COLUMN "deanDecision"`);

        await queryRunner.query(`ALTER TABLE "appeals" DROP CONSTRAINT "FK_appeals_hodFeedbackBy"`);
        await queryRunner.query(`ALTER TABLE "appeals" DROP COLUMN "hodFeedbackAt"`);
        await queryRunner.query(`ALTER TABLE "appeals" DROP COLUMN "hodFeedbackById"`);
        await queryRunner.query(`ALTER TABLE "appeals" DROP COLUMN "hodFeedback"`);

        await queryRunner.query(`ALTER TABLE "appeals" DROP COLUMN "finalDecisionJustification"`);

        // Reset status default
        await queryRunner.query(`ALTER TABLE "appeals" ALTER COLUMN "status" SET DEFAULT 'pending'`);
    }

}