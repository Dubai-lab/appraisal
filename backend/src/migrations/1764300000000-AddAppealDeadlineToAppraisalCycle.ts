import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAppealDeadlineToAppraisalCycle1764300000000 implements MigrationInterface {
    name = 'AddAppealDeadlineToAppraisalCycle1764300000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "appraisal_cycles" ADD "appealDeadline" date`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "appraisal_cycles" DROP COLUMN "appealDeadline"`);
    }

}