import { MigrationInterface, QueryRunner } from 'typeorm';

export class RemoveObjectiveIdFromReviews1763980000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Drop the objectiveId column from self_reviews table
    await queryRunner.query(
      `ALTER TABLE "self_reviews" DROP COLUMN IF EXISTS "objectiveId"`,
    );

    // Drop the objectiveId column from manager_reviews table
    await queryRunner.query(
      `ALTER TABLE "manager_reviews" DROP COLUMN IF EXISTS "objectiveId"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Restore the objectiveId column to self_reviews table
    await queryRunner.query(
      `ALTER TABLE "self_reviews" ADD COLUMN "objectiveId" uuid`,
    );

    // Restore the objectiveId column to manager_reviews table
    await queryRunner.query(
      `ALTER TABLE "manager_reviews" ADD COLUMN "objectiveId" uuid`,
    );
  }
}
