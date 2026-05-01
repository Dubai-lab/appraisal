import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class AddAppraisalCycleDepartmentsRelation1763950000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create join table for many-to-many relationship
    await queryRunner.createTable(
      new Table({
        name: 'appraisal_cycle_departments',
        columns: [
          {
            name: 'cycleId',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'departmentId',
            type: 'uuid',
            isPrimary: true,
          },
        ],
      }),
      true,
    );

    // Add foreign keys
    await queryRunner.createForeignKey(
      'appraisal_cycle_departments',
      new TableForeignKey({
        columnNames: ['cycleId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'appraisal_cycles',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'appraisal_cycle_departments',
      new TableForeignKey({
        columnNames: ['departmentId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'departments',
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('appraisal_cycle_departments');

    if (table) {
      const foreignKeys = table.foreignKeys;
      for (const fk of foreignKeys) {
        await queryRunner.dropForeignKey('appraisal_cycle_departments', fk);
      }
      await queryRunner.dropTable('appraisal_cycle_departments');
    }
  }
}
