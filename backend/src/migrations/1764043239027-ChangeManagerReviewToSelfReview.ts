import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangeManagerReviewToSelfReview1764043239027 implements MigrationInterface {
    name = 'ChangeManagerReviewToSelfReview1764043239027'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "self_reviews" DROP CONSTRAINT "FK_self_reviews_objectiveId"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP CONSTRAINT "FK_manager_reviews_objectiveId"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP CONSTRAINT "FK_manager_reviews_employeeId"`);
        await queryRunner.query(`ALTER TABLE "appraisal_cycle_departments" DROP CONSTRAINT "FK_18cbf6bbd39577fa5b81ef35910"`);
        await queryRunner.query(`ALTER TABLE "appraisal_cycle_departments" DROP CONSTRAINT "FK_f11f3df66121e6acf362e99e39e"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" RENAME COLUMN "objectiveId" TO "selfReviewId"`);
        await queryRunner.query(`ALTER TABLE "self_reviews" DROP COLUMN "objectiveId"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP COLUMN "selfReviewId"`);
        await queryRunner.query(`ALTER TABLE "self_reviews" ADD "objectiveId" uuid`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD "selfReviewId" uuid`);
        await queryRunner.query(`CREATE INDEX "IDX_18cbf6bbd39577fa5b81ef3591" ON "appraisal_cycle_departments" ("cycleId") `);
        await queryRunner.query(`CREATE INDEX "IDX_f11f3df66121e6acf362e99e39" ON "appraisal_cycle_departments" ("departmentId") `);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD CONSTRAINT "FK_ad6abf45cec4b58e72c17d0d2ce" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "self_reviews" ADD CONSTRAINT "FK_a7b127fc0f6d80e158ea677f716" FOREIGN KEY ("objectiveId") REFERENCES "objectives"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD CONSTRAINT "FK_fd4ed603024da5afcd0a38ae9a1" FOREIGN KEY ("selfReviewId") REFERENCES "self_reviews"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "appraisal_cycle_departments" ADD CONSTRAINT "FK_18cbf6bbd39577fa5b81ef35910" FOREIGN KEY ("cycleId") REFERENCES "appraisal_cycles"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "appraisal_cycle_departments" ADD CONSTRAINT "FK_f11f3df66121e6acf362e99e39e" FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "appraisal_cycle_departments" DROP CONSTRAINT "FK_f11f3df66121e6acf362e99e39e"`);
        await queryRunner.query(`ALTER TABLE "appraisal_cycle_departments" DROP CONSTRAINT "FK_18cbf6bbd39577fa5b81ef35910"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP CONSTRAINT "FK_fd4ed603024da5afcd0a38ae9a1"`);
        await queryRunner.query(`ALTER TABLE "self_reviews" DROP CONSTRAINT "FK_a7b127fc0f6d80e158ea677f716"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP CONSTRAINT "FK_ad6abf45cec4b58e72c17d0d2ce"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f11f3df66121e6acf362e99e39"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_18cbf6bbd39577fa5b81ef3591"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" DROP COLUMN "selfReviewId"`);
        await queryRunner.query(`ALTER TABLE "self_reviews" DROP COLUMN "objectiveId"`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD "selfReviewId" uuid`);
        await queryRunner.query(`ALTER TABLE "self_reviews" ADD "objectiveId" uuid`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" RENAME COLUMN "selfReviewId" TO "objectiveId"`);
        await queryRunner.query(`ALTER TABLE "appraisal_cycle_departments" ADD CONSTRAINT "FK_f11f3df66121e6acf362e99e39e" FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "appraisal_cycle_departments" ADD CONSTRAINT "FK_18cbf6bbd39577fa5b81ef35910" FOREIGN KEY ("cycleId") REFERENCES "appraisal_cycles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD CONSTRAINT "FK_manager_reviews_employeeId" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "manager_reviews" ADD CONSTRAINT "FK_manager_reviews_objectiveId" FOREIGN KEY ("objectiveId") REFERENCES "objectives"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "self_reviews" ADD CONSTRAINT "FK_self_reviews_objectiveId" FOREIGN KEY ("objectiveId") REFERENCES "objectives"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
