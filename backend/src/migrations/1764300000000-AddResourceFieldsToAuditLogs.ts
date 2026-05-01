import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddResourceFieldsToAuditLogs1764300000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'audit_logs',
      new TableColumn({
        name: 'resource',
        type: 'varchar',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      'audit_logs',
      new TableColumn({
        name: 'resourceId',
        type: 'varchar',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('audit_logs', 'resourceId');
    await queryRunner.dropColumn('audit_logs', 'resource');
  }
}
