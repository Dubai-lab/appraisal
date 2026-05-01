import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddMissingObjectiveColumns1764050000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('objectives');

    // Add objectiveType column if it doesn't exist
    if (!table?.findColumnByName('objectiveType')) {
      await queryRunner.addColumn(
        'objectives',
        new TableColumn({
          name: 'objectiveType',
          type: 'varchar',
          default: "'department'",
          isNullable: false,
        }),
      );
    }

    // Add approvalStatus column if it doesn't exist
    if (!table?.findColumnByName('approvalStatus')) {
      await queryRunner.addColumn(
        'objectives',
        new TableColumn({
          name: 'approvalStatus',
          type: 'varchar',
          default: "'draft'",
          isNullable: false,
        }),
      );
    }

    // Add approvalComment column if it doesn't exist
    if (!table?.findColumnByName('approvalComment')) {
      await queryRunner.addColumn(
        'objectives',
        new TableColumn({
          name: 'approvalComment',
          type: 'text',
          isNullable: true,
        }),
      );
    }

    // Add approvedAt column if it doesn't exist
    if (!table?.findColumnByName('approvedAt')) {
      await queryRunner.addColumn(
        'objectives',
        new TableColumn({
          name: 'approvedAt',
          type: 'timestamp',
          isNullable: true,
        }),
      );
    }

    // Add submittedAt column if it doesn't exist
    if (!table?.findColumnByName('submittedAt')) {
      await queryRunner.addColumn(
        'objectives',
        new TableColumn({
          name: 'submittedAt',
          type: 'timestamp',
          isNullable: true,
        }),
      );
    }

    // Add submittedById column if it doesn't exist
    if (!table?.findColumnByName('submittedById')) {
      await queryRunner.addColumn(
        'objectives',
        new TableColumn({
          name: 'submittedById',
          type: 'uuid',
          isNullable: true,
        }),
      );
    }

    // Add approvedById column if it doesn't exist
    if (!table?.findColumnByName('approvedById')) {
      await queryRunner.addColumn(
        'objectives',
        new TableColumn({
          name: 'approvedById',
          type: 'uuid',
          isNullable: true,
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('objectives');
    const columns = [
      'approvedById',
      'submittedById',
      'submittedAt',
      'approvedAt',
      'approvalComment',
      'approvalStatus',
      'objectiveType',
    ];

    for (const columnName of columns) {
      if (table?.findColumnByName(columnName)) {
        await queryRunner.dropColumn('objectives', columnName);
      }
    }
  }
}
