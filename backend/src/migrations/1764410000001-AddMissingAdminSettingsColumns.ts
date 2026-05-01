import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddMissingAdminSettingsColumns1764410000001
  implements MigrationInterface
{
  name = 'AddMissingAdminSettingsColumns1764410000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'admin_settings',
      new TableColumn({
        name: 'systemName',
        type: 'varchar',
        isNullable: false,
        default: "'Performance Appraisal System'",
      }),
    );

    await queryRunner.addColumn(
      'admin_settings',
      new TableColumn({
        name: 'maxUploadSize',
        type: 'int',
        isNullable: false,
        default: 10,
      }),
    );

    await queryRunner.addColumn(
      'admin_settings',
      new TableColumn({
        name: 'enableAutoNotifications',
        type: 'boolean',
        isNullable: false,
        default: true,
      }),
    );

    await queryRunner.addColumn(
      'admin_settings',
      new TableColumn({
        name: 'autoNotificationDays',
        type: 'int',
        isNullable: false,
        default: 7,
      }),
    );

    await queryRunner.addColumn(
      'admin_settings',
      new TableColumn({
        name: 'enableAuditLogging',
        type: 'boolean',
        isNullable: false,
        default: true,
      }),
    );

    await queryRunner.addColumn(
      'admin_settings',
      new TableColumn({
        name: 'logRetentionDays',
        type: 'int',
        isNullable: false,
        default: 90,
      }),
    );

    await queryRunner.addColumn(
      'admin_settings',
      new TableColumn({
        name: 'maintenanceMode',
        type: 'boolean',
        isNullable: false,
        default: false,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('admin_settings', 'systemName');
    await queryRunner.dropColumn('admin_settings', 'maxUploadSize');
    await queryRunner.dropColumn('admin_settings', 'enableAutoNotifications');
    await queryRunner.dropColumn('admin_settings', 'autoNotificationDays');
    await queryRunner.dropColumn('admin_settings', 'enableAuditLogging');
    await queryRunner.dropColumn('admin_settings', 'logRetentionDays');
    await queryRunner.dropColumn('admin_settings', 'maintenanceMode');
  }
}
