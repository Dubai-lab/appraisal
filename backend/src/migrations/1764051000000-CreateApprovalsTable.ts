import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class CreateApprovalsTable1764051000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'approvals',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'uuid_generate_v4()',
          },
          {
            name: 'managerReviewId',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'actionType',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'status',
            type: 'varchar',
            default: "'pending'",
            isNullable: false,
          },
          {
            name: 'approvedById',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'approvalNotes',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'rejectionReason',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'requestedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'decidedAt',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
      }),
      true,
    );

    // Foreign key: approvals.managerReviewId -> manager_reviews.id
    await queryRunner.createForeignKey(
      'approvals',
      new TableForeignKey({
        columnNames: ['managerReviewId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'manager_reviews',
        onDelete: 'CASCADE',
      }),
    );

    // Foreign key: approvals.approvedById -> users.id
    await queryRunner.createForeignKey(
      'approvals',
      new TableForeignKey({
        columnNames: ['approvedById'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('approvals', true);
  }
}
