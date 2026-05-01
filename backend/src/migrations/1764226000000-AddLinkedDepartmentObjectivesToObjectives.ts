import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddLinkedDepartmentObjectivesToObjectives1764226000000
  implements MigrationInterface
{
  name = 'AddLinkedDepartmentObjectivesToObjectives1764226000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "objectives"
      ADD "linkedDepartmentObjectiveIds" uuid[] NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "objectives"
      DROP COLUMN "linkedDepartmentObjectiveIds"
    `);
  }
}
