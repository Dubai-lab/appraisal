import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddStatusToSelfReview1764280000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'self_reviews',
      new TableColumn({
        name: 'status',
        type: 'varchar',
        default: "'draft'",
        isNullable: false,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('self_reviews', 'status');
  }
}
