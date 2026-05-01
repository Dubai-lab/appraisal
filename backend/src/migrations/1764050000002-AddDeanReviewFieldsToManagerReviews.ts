import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
} from 'typeorm';

export class AddDeanReviewFieldsToManagerReviews1764050000002
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('manager_reviews');

    // Add deanReviewStatus column
    if (!table?.findColumnByName('deanReviewStatus')) {
      await queryRunner.addColumn(
        'manager_reviews',
        new TableColumn({
          name: 'deanReviewStatus',
          type: 'varchar',
          default: "'pending-dean-review'",
          isNullable: false,
        }),
      );
    }

    // Add flaggedForAppeal column
    if (!table?.findColumnByName('flaggedForAppeal')) {
      await queryRunner.addColumn(
        'manager_reviews',
        new TableColumn({
          name: 'flaggedForAppeal',
          type: 'boolean',
          default: false,
          isNullable: false,
        }),
      );
    }

    // Add flaggedForHRAction column
    if (!table?.findColumnByName('flaggedForHRAction')) {
      await queryRunner.addColumn(
        'manager_reviews',
        new TableColumn({
          name: 'flaggedForHRAction',
          type: 'boolean',
          default: false,
          isNullable: false,
        }),
      );
    }

    // Add recommendationStatus column
    if (!table?.findColumnByName('recommendationStatus')) {
      await queryRunner.addColumn(
        'manager_reviews',
        new TableColumn({
          name: 'recommendationStatus',
          type: 'varchar',
          default: "'pending'",
          isNullable: false,
        }),
      );
    }

    // Add strengths column
    if (!table?.findColumnByName('strengths')) {
      await queryRunner.addColumn(
        'manager_reviews',
        new TableColumn({
          name: 'strengths',
          type: 'text',
          isNullable: true,
        }),
      );
    }

    // Add developmentAreas column
    if (!table?.findColumnByName('developmentAreas')) {
      await queryRunner.addColumn(
        'manager_reviews',
        new TableColumn({
          name: 'developmentAreas',
          type: 'text',
          isNullable: true,
        }),
      );
    }

    // Add submittedById column
    if (!table?.findColumnByName('submittedById')) {
      await queryRunner.addColumn(
        'manager_reviews',
        new TableColumn({
          name: 'submittedById',
          type: 'uuid',
          isNullable: true,
        }),
      );

      // Add foreign key constraint
      await queryRunner.createForeignKey(
        'manager_reviews',
        new TableForeignKey({
          columnNames: ['submittedById'],
          referencedColumnNames: ['id'],
          referencedTableName: 'users',
          onDelete: 'SET NULL',
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('manager_reviews');

    // Drop foreign key first
    const submittedByForeignKey = table?.foreignKeys.find((fk) =>
      fk.columnNames.includes('submittedById'),
    );
    if (submittedByForeignKey) {
      await queryRunner.dropForeignKey(
        'manager_reviews',
        submittedByForeignKey,
      );
    }

    // Drop columns in reverse order
    const columnsToDrop = [
      'developmentAreas',
      'strengths',
      'recommendationStatus',
      'flaggedForHRAction',
      'flaggedForAppeal',
      'deanReviewStatus',
      'submittedById',
    ];

    for (const columnName of columnsToDrop) {
      if (table?.findColumnByName(columnName)) {
        await queryRunner.dropColumn('manager_reviews', columnName);
      }
    }
  }
}
