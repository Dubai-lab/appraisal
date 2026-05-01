import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class CreateAppealstable1764051100000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'appeals',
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
            name: 'submittedById',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'statement',
            type: 'text',
            isNullable: false,
          },
          {
            name: 'status',
            type: 'varchar',
            default: "'pending'",
            isNullable: false,
          },
          {
            name: 'decidedById',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'decisionJustification',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'newRating',
            type: 'numeric',
            isNullable: true,
          },
          {
            name: 'newRecommendation',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'submittedAt',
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

    // Foreign key: appeals.managerReviewId -> manager_reviews.id
    await queryRunner.createForeignKey(
      'appeals',
      new TableForeignKey({
        columnNames: ['managerReviewId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'manager_reviews',
        onDelete: 'CASCADE',
      }),
    );

    // Foreign key: appeals.submittedById -> users.id
    await queryRunner.createForeignKey(
      'appeals',
      new TableForeignKey({
        columnNames: ['submittedById'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Foreign key: appeals.decidedById -> users.id
    await queryRunner.createForeignKey(
      'appeals',
      new TableForeignKey({
        columnNames: ['decidedById'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('appeals', true);
  }
}
