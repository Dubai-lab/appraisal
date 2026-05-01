import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
} from 'typeorm';

export class AddCycleIdToSelfReview1732707200000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // First, delete all existing self-reviews (test data)
    // This is safe since we're in early development
    await queryRunner.query(`TRUNCATE TABLE self_reviews CASCADE`);

    // Add cycleId column as NOT NULL
    await queryRunner.addColumn(
      'self_reviews',
      new TableColumn({
        name: 'cycleId',
        type: 'uuid',
        isNullable: false,
      }),
    );

    // Add foreign key to appraisal_cycles
    await queryRunner.createForeignKey(
      'self_reviews',
      new TableForeignKey({
        columnNames: ['cycleId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'appraisal_cycles',
        onDelete: 'CASCADE',
      }),
    );

    // Create unique constraint for employee + cycle
    // This ensures one self-review per employee per cycle
    await queryRunner.query(`
      ALTER TABLE self_reviews
      ADD CONSTRAINT unique_employee_cycle UNIQUE ("employeeId", "cycleId")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop unique constraint if it exists
    await queryRunner.query(`
      ALTER TABLE self_reviews
      DROP CONSTRAINT IF EXISTS unique_employee_cycle
    `);

    // Drop foreign key
    await queryRunner.query(`
      ALTER TABLE self_reviews
      DROP CONSTRAINT IF EXISTS "FK_self_reviews_cycleId_appraisal_cycles_id"
    `);

    // Drop column
    await queryRunner.dropColumn('self_reviews', 'cycleId');
  }
}
