import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddNotificationTitleAndMessage1764050000001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('notifications');

    // Add title column if it doesn't exist
    if (!table?.findColumnByName('title')) {
      await queryRunner.addColumn(
        'notifications',
        new TableColumn({
          name: 'title',
          type: 'varchar',
          isNullable: true,
        }),
      );
    }

    // Add message column if it doesn't exist
    if (!table?.findColumnByName('message')) {
      await queryRunner.addColumn(
        'notifications',
        new TableColumn({
          name: 'message',
          type: 'varchar',
          isNullable: true,
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('notifications');

    if (table?.findColumnByName('message')) {
      await queryRunner.dropColumn('notifications', 'message');
    }

    if (table?.findColumnByName('title')) {
      await queryRunner.dropColumn('notifications', 'title');
    }
  }
}
