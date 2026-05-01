import { MigrationInterface, QueryRunner } from "typeorm";

export class AddHodAgreementFieldsToManagerReviews1764271000000 implements MigrationInterface {
    name = 'AddHodAgreementFieldsToManagerReviews1764271000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add HOD agreement fields to manager_reviews table
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD "hodAgreedWithDean" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD "hodAgreementComments" text`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD "hodAgreedAt" TIMESTAMP WITH TIME ZONE`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD "agreementStatus" character varying NOT NULL DEFAULT 'pending-hod-agreement'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP COLUMN "agreementStatus"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP COLUMN "hodAgreedAt"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP COLUMN "hodAgreementComments"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP COLUMN "hodAgreedWithDean"`);
    }

}
