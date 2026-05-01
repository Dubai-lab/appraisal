import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTargetValueAndUnitToObjectives1764047617791 implements MigrationInterface {
    name = 'AddTargetValueAndUnitToObjectives1764047617791'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "self_reviews" DROP CONSTRAINT "FK_a7b127fc0f6d80e158ea677f716"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP CONSTRAINT "FK_fd4ed603024da5afcd0a38ae9a1"`);
        await queryRunner.query(`ALTER TABLE "self_reviews" DROP COLUMN "objectiveId"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP COLUMN "selfReviewId"`);
        await queryRunner.query(`ALTER TABLE "objectives" ADD "targetValue" numeric`);
        await queryRunner.query(`ALTER TABLE "objectives" ADD "unit" character varying`);
        await queryRunner.query(`ALTER TABLE "self_reviews" ADD "objectiveId" uuid`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD "selfReviewId" uuid`);
        await queryRunner.query(`ALTER TABLE "self_reviews" ADD CONSTRAINT "FK_a7b127fc0f6d80e158ea677f716" FOREIGN KEY ("objectiveId") REFERENCES "objectives"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD CONSTRAINT "FK_fd4ed603024da5afcd0a38ae9a1" FOREIGN KEY ("selfReviewId") REFERENCES "self_reviews"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP CONSTRAINT "FK_fd4ed603024da5afcd0a38ae9a1"`);
        await queryRunner.query(`ALTER TABLE "self_reviews" DROP CONSTRAINT "FK_a7b127fc0f6d80e158ea677f716"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP COLUMN "selfReviewId"`);
        await queryRunner.query(`ALTER TABLE "self_reviews" DROP COLUMN "objectiveId"`);
        await queryRunner.query(`ALTER TABLE "objectives" DROP COLUMN "unit"`);
        await queryRunner.query(`ALTER TABLE "objectives" DROP COLUMN "targetValue"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD "selfReviewId" uuid`);
        await queryRunner.query(`ALTER TABLE "self_reviews" ADD "objectiveId" uuid`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD CONSTRAINT "FK_fd4ed603024da5afcd0a38ae9a1" FOREIGN KEY ("selfReviewId") REFERENCES "self_reviews"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "self_reviews" ADD CONSTRAINT "FK_a7b127fc0f6d80e158ea677f716" FOREIGN KEY ("objectiveId") REFERENCES "objectives"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
