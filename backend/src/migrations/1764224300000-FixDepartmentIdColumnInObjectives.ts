import { MigrationInterface, QueryRunner } from 'typeorm';

export class FixDepartmentIdColumnInObjectives1764224300000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if column exists, if not add it
    const hasColumn = await queryRunner.query(
      `SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'objectives' AND column_name = 'departmentId'
      )`,
    );

    if (!hasColumn[0].exists) {
      // Add departmentId column
      await queryRunner.query(
        `ALTER TABLE "objectives" ADD COLUMN "departmentId" uuid`,
      );

      // Add foreign key constraint
      await queryRunner.query(
        `ALTER TABLE "objectives" ADD CONSTRAINT fk_objectives_department FOREIGN KEY ("departmentId") REFERENCES "departments"(id) ON DELETE SET NULL`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key if exists
    await queryRunner.query(
      `ALTER TABLE "objectives" DROP CONSTRAINT IF EXISTS fk_objectives_department`,
    );

    // Drop column if exists
    await queryRunner.query(
      `ALTER TABLE "objectives" DROP COLUMN IF EXISTS "departmentId"`,
    );
  }
}
