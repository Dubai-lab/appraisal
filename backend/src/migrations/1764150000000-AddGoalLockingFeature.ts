import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
} from 'typeorm';

export class AddGoalLockingFeature1764150000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add goal locking columns to objectives table
    await queryRunner.addColumn(
      'objectives',
      new TableColumn({
        name: 'isLocked',
        type: 'boolean',
        default: false,
        comment: 'Goal is locked after HOD approval - cannot be edited',
      }),
    );

    await queryRunner.addColumn(
      'objectives',
      new TableColumn({
        name: 'lockedReason',
        type: 'text',
        isNullable: true,
        comment: 'Reason why goal is locked (e.g., "Approved by HOD on...")',
      }),
    );

    await queryRunner.addColumn(
      'objectives',
      new TableColumn({
        name: 'lockedAt',
        type: 'timestamp',
        isNullable: true,
        comment: 'When goal was locked',
      }),
    );

    await queryRunner.addColumn(
      'objectives',
      new TableColumn({
        name: 'lockedByUserId',
        type: 'uuid',
        isNullable: true,
        comment: 'Which user (typically HOD) locked the goal',
      }),
    );

    // Add foreign key relationship
    await queryRunner.createForeignKey(
      'objectives',
      new TableForeignKey({
        columnNames: ['lockedByUserId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key
    const table = await queryRunner.getTable('objectives');
    if (table) {
      const foreignKey = table.foreignKeys.find(
        (fk) => fk.columnNames[0] === 'lockedByUserId',
      );
      if (foreignKey) {
        await queryRunner.dropForeignKey('objectives', foreignKey);
      }
    }

    // Drop columns in reverse order
    await queryRunner.dropColumn('objectives', 'lockedByUserId');
    await queryRunner.dropColumn('objectives', 'lockedAt');
    await queryRunner.dropColumn('objectives', 'lockedReason');
    await queryRunner.dropColumn('objectives', 'isLocked');
  }
}
