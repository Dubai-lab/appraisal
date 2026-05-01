import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddFormResponsesToMidCycleCheckins1764290000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'mid_cycle_checkins',
      new TableColumn({
        name: 'formResponses',
        type: 'jsonb',
        isNullable: true,
        default: "'{}'",
        comment: 'Responses to form template questions',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('mid_cycle_checkins', 'formResponses');
  }
}
