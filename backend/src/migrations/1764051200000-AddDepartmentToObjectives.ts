import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddDepartmentToObjectives1764051200000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add departmentId column (nullable for department objectives)
    await queryRunner.addColumn(
      'objectives',
      new TableColumn({
        name: 'departmentId',
        type: 'uuid',
        isNullable: true,
      }),
    );

    // Add foreign key constraint
    await queryRunner.query(
      `ALTER TABLE objectives ADD CONSTRAINT fk_objectives_department FOREIGN KEY ("departmentId") REFERENCES departments(id) ON DELETE SET NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key
    await queryRunner.query(
      `ALTER TABLE objectives DROP CONSTRAINT fk_objectives_department`,
    );

    // Drop column
    await queryRunner.dropColumn('objectives', 'departmentId');
  }
}
