import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateAdminSettingsTable1764410000000
  implements MigrationInterface
{
  name = 'CreateAdminSettingsTable1764410000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'admin_settings',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'uuid_generate_v4()',
          },
          {
            name: 'systemName',
            type: 'varchar',
            isNullable: false,
            default: "'Performance Appraisal System'",
          },
          {
            name: 'maxUploadSize',
            type: 'int',
            isNullable: false,
            default: 10,
          },
          {
            name: 'enableAutoNotifications',
            type: 'boolean',
            isNullable: false,
            default: true,
          },
          {
            name: 'autoNotificationDays',
            type: 'int',
            isNullable: false,
            default: 7,
          },
          {
            name: 'enableAuditLogging',
            type: 'boolean',
            isNullable: false,
            default: true,
          },
          {
            name: 'logRetentionDays',
            type: 'int',
            isNullable: false,
            default: 90,
          },
          {
            name: 'maintenanceMode',
            type: 'boolean',
            isNullable: false,
            default: false,
          },
          {
            name: 'themeName',
            type: 'varchar',
            isNullable: true,
            default: "'light'",
          },
          {
            name: 'primaryColor',
            type: 'varchar',
            isNullable: true,
            default: "'#007bff'",
          },
          {
            name: 'logoUrl',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'schoolName',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'schoolAddress',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'emailHost',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'emailPort',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'emailUser',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'emailPassword',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'emailSecure',
            type: 'boolean',
            isNullable: false,
            default: false,
          },
          {
            name: 'appraisalStartDate',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'appraisalEndDate',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'appraisalStatus',
            type: 'varchar',
            isNullable: true,
            default: "'inactive'",
          },
          {
            name: 'sessionTimeout',
            type: 'int',
            isNullable: true,
            default: 1800,
          },
          {
            name: 'maxLoginAttempts',
            type: 'int',
            isNullable: true,
            default: 5,
          },
          {
            name: 'passwordExpiryDays',
            type: 'int',
            isNullable: true,
            default: 90,
          },
          {
            name: 'requireMfa',
            type: 'boolean',
            isNullable: false,
            default: false,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('admin_settings', true);
  }
}
