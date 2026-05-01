import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddFormResponsesToSelfReview1764225000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if column exists before adding
    const table = await queryRunner.getTable('self_reviews');
    const columnExists = table?.columns.find(
      (col) => col.name === 'formResponses',
    );

    if (!columnExists) {
      await queryRunner.addColumn(
        'self_reviews',
        new TableColumn({
          name: 'formResponses',
          type: 'jsonb',
          isNullable: true,
          default: "'{}'",
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('self_reviews');
    const columnExists = table?.columns.find(
      (col) => col.name === 'formResponses',
    );

    if (columnExists) {
      await queryRunner.dropColumn('self_reviews', 'formResponses');
    }
  }
}
