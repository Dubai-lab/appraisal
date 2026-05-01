import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddObjectiveTypeAndApprovalFieldsToObjectives1732641600000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add objectiveType column
    await queryRunner.addColumn(
      'objectives',
      new TableColumn({
        name: 'objectiveType',
        type: 'varchar',
        default: "'department'",
        isNullable: false,
      }),
    );

    // Add approvalStatus column
    await queryRunner.addColumn(
      'objectives',
      new TableColumn({
        name: 'approvalStatus',
        type: 'varchar',
        default: "'draft'",
        isNullable: false,
      }),
    );

    // Add approvalComment column
    await queryRunner.addColumn(
      'objectives',
      new TableColumn({
        name: 'approvalComment',
        type: 'text',
        isNullable: true,
      }),
    );

    // Add approvedAt column
    await queryRunner.addColumn(
      'objectives',
      new TableColumn({
        name: 'approvedAt',
        type: 'timestamp',
        isNullable: true,
      }),
    );

    // Add submittedAt column
    await queryRunner.addColumn(
      'objectives',
      new TableColumn({
        name: 'submittedAt',
        type: 'timestamp',
        isNullable: true,
      }),
    );

    // Add submittedBy column (foreign key to users)
    await queryRunner.addColumn(
      'objectives',
      new TableColumn({
        name: 'submittedById',
        type: 'uuid',
        isNullable: true,
      }),
    );

    // Add approvedBy column (foreign key to users)
    await queryRunner.addColumn(
      'objectives',
      new TableColumn({
        name: 'approvedById',
        type: 'uuid',
        isNullable: true,
      }),
    );

    // Add foreign key constraints
    await queryRunner.query(
      `ALTER TABLE objectives ADD CONSTRAINT fk_objectives_submittedBy FOREIGN KEY ("submittedById") REFERENCES users(id) ON DELETE SET NULL`,
    );

    await queryRunner.query(
      `ALTER TABLE objectives ADD CONSTRAINT fk_objectives_approvedBy FOREIGN KEY ("approvedById") REFERENCES users(id) ON DELETE SET NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign keys
    await queryRunner.query(
      `ALTER TABLE objectives DROP CONSTRAINT fk_objectives_approvedBy`,
    );
    await queryRunner.query(
      `ALTER TABLE objectives DROP CONSTRAINT fk_objectives_submittedBy`,
    );

    // Drop columns
    await queryRunner.dropColumn('objectives', 'approvedById');
    await queryRunner.dropColumn('objectives', 'submittedById');
    await queryRunner.dropColumn('objectives', 'submittedAt');
    await queryRunner.dropColumn('objectives', 'approvedAt');
    await queryRunner.dropColumn('objectives', 'approvalComment');
    await queryRunner.dropColumn('objectives', 'approvalStatus');
    await queryRunner.dropColumn('objectives', 'objectiveType');
  }
}
