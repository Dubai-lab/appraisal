import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateMidCycleCheckinsTable1764150000001
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'mid_cycle_checkins',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'uuid_generate_v4()',
          },
          {
            name: 'employeeId',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'cycleId',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'hodUserId',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'employeeProgress',
            type: 'text',
            isNullable: true,
            comment: "Employee's progress update",
          },
          {
            name: 'challenges',
            type: 'text',
            isNullable: true,
            comment: 'Obstacles encountered',
          },
          {
            name: 'supportNeeded',
            type: 'text',
            isNullable: true,
            comment: 'Support requested from HOD',
          },
          {
            name: 'hodFeedback',
            type: 'text',
            isNullable: true,
            comment: 'HOD coaching and feedback',
          },
          {
            name: 'adjustmentsDiscussed',
            type: 'text',
            isNullable: true,
            comment: 'Any goal adjustments discussed',
          },
          {
            name: 'status',
            type: 'varchar',
            default: "'completed'",
            comment: 'scheduled, completed, or postponed',
          },
          {
            name: 'scheduledDate',
            type: 'timestamp',
            isNullable: true,
            comment: 'When check-in is scheduled',
          },
          {
            name: 'completedDate',
            type: 'timestamp',
            isNullable: true,
            comment: 'When check-in was completed',
          },
          {
            name: 'isOfficial',
            type: 'boolean',
            default: false,
            comment: 'If recorded as formal check-in',
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'now()',
          },
        ],
        foreignKeys: [
          {
            columnNames: ['employeeId'],
            referencedTableName: 'employees',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
          {
            columnNames: ['cycleId'],
            referencedTableName: 'appraisal_cycles',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
          {
            columnNames: ['hodUserId'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
        ],
      }),
      true,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('mid_cycle_checkins');
  }
}
