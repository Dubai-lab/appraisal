import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddEmployeeAndObjectiveColumnsToReviews1763990000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add objectiveId column to manager_reviews if it doesn't exist
    await queryRunner.query(
      `ALTER TABLE "manager_reviews" ADD COLUMN IF NOT EXISTS "objectiveId" uuid`,
    );

    // Add employeeId column to manager_reviews
    await queryRunner.query(
      `ALTER TABLE "manager_reviews" ADD COLUMN IF NOT EXISTS "employeeId" uuid`,
    );

    // Add foreign key constraint for objectiveId in manager_reviews
    // Check if constraint doesn't exist before adding
    const objConstraintResult = (await queryRunner.query(
      `SELECT constraint_name FROM information_schema.table_constraints 
       WHERE table_name = 'manager_reviews' AND constraint_name = 'FK_manager_reviews_objectiveId'`,
    )) as Array<unknown>;

    if (!objConstraintResult || objConstraintResult.length === 0) {
      await queryRunner.query(
        `ALTER TABLE "manager_reviews" ADD CONSTRAINT "FK_manager_reviews_objectiveId" FOREIGN KEY ("objectiveId") REFERENCES "objectives"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
      );
    }

    // Add foreign key constraint for employeeId in manager_reviews
    const empConstraintResult = (await queryRunner.query(
      `SELECT constraint_name FROM information_schema.table_constraints 
       WHERE table_name = 'manager_reviews' AND constraint_name = 'FK_manager_reviews_employeeId'`,
    )) as Array<unknown>;

    if (!empConstraintResult || empConstraintResult.length === 0) {
      await queryRunner.query(
        `ALTER TABLE "manager_reviews" ADD CONSTRAINT "FK_manager_reviews_employeeId" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
      );
    }

    // Add objectiveId column to self_reviews if it doesn't exist
    await queryRunner.query(
      `ALTER TABLE "self_reviews" ADD COLUMN IF NOT EXISTS "objectiveId" uuid`,
    );

    // Add foreign key constraint for objectiveId in self_reviews
    const selfObjConstraintResult = (await queryRunner.query(
      `SELECT constraint_name FROM information_schema.table_constraints 
       WHERE table_name = 'self_reviews' AND constraint_name = 'FK_self_reviews_objectiveId'`,
    )) as Array<unknown>;

    if (!selfObjConstraintResult || selfObjConstraintResult.length === 0) {
      await queryRunner.query(
        `ALTER TABLE "self_reviews" ADD CONSTRAINT "FK_self_reviews_objectiveId" FOREIGN KEY ("objectiveId") REFERENCES "objectives"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key constraints
    await queryRunner.query(
      `ALTER TABLE "manager_reviews" DROP CONSTRAINT IF EXISTS "FK_manager_reviews_objectiveId"`,
    );

    await queryRunner.query(
      `ALTER TABLE "manager_reviews" DROP CONSTRAINT IF EXISTS "FK_manager_reviews_employeeId"`,
    );

    await queryRunner.query(
      `ALTER TABLE "self_reviews" DROP CONSTRAINT IF EXISTS "FK_self_reviews_objectiveId"`,
    );

    // Drop columns
    await queryRunner.query(
      `ALTER TABLE "manager_reviews" DROP COLUMN IF EXISTS "objectiveId"`,
    );

    await queryRunner.query(
      `ALTER TABLE "manager_reviews" DROP COLUMN IF EXISTS "employeeId"`,
    );

    await queryRunner.query(
      `ALTER TABLE "self_reviews" DROP COLUMN IF EXISTS "objectiveId"`,
    );
  }
}
