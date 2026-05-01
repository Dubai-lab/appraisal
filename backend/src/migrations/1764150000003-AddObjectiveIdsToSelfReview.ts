import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddObjectiveIdsToSelfReview1764150000003
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'self_reviews',
      new TableColumn({
        name: 'objectiveIds',
        type: 'uuid',
        isArray: true,
        isNullable: true,
        default: `'{}'`,
        comment:
          'Array of objective IDs (both department and personal) for this self-review',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('self_reviews', 'objectiveIds');
  }
}
