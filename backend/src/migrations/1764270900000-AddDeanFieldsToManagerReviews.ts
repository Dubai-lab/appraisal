import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDeanFieldsToManagerReviews1764270900000 implements MigrationInterface {
    name = 'AddDeanFieldsToManagerReviews1764270900000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add dean review fields to manager_reviews table
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD "deanComments" text`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD "deanRecommendationOverride" character varying`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD "deanOverrideJustification" text`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD "deanConsistencyCheck" character varying`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD "deanApprovedAt" TIMESTAMP WITH TIME ZONE`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD "deanReviewedById" uuid`);
        
        // Add foreign key for deanReviewedBy
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD CONSTRAINT "FK_ae1f2b9c093e3736f0df2002a69" FOREIGN KEY ("deanReviewedById") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP CONSTRAINT "FK_ae1f2b9c093e3736f0df2002a69"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP COLUMN "deanReviewedById"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP COLUMN "deanApprovedAt"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP COLUMN "deanConsistencyCheck"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP COLUMN "deanOverrideJustification"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP COLUMN "deanRecommendationOverride"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP COLUMN "deanComments"`);
    }

}
