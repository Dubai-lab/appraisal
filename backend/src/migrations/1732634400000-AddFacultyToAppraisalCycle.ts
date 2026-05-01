import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class AddFacultyToAppraisalCycle1732634400000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create the appraisal_cycle_faculties junction table
    await queryRunner.createTable(
      new Table({
        name: 'appraisal_cycle_faculties',
        columns: [
          {
            name: 'cycleId',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'facultyId',
            type: 'uuid',
            isPrimary: true,
          },
        ],
        foreignKeys: [
          new TableForeignKey({
            columnNames: ['cycleId'],
            referencedTableName: 'appraisal_cycles',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          }),
          new TableForeignKey({
            columnNames: ['facultyId'],
            referencedTableName: 'faculties',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          }),
        ],
      }),
      true,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop the junction table
    await queryRunner.dropTable('appraisal_cycle_faculties');
  }
}
