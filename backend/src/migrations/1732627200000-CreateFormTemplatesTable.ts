import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateFormTemplatesTable1732627200000
  implements MigrationInterface
{
  name = 'CreateFormTemplatesTable1732627200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create form_templates table
    await queryRunner.createTable(
      new Table({
        name: 'form_templates',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'gen_random_uuid()',
          },
          {
            name: 'name',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'description',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'questions',
            type: 'jsonb',
            default: "'[]'",
            isNullable: true,
          },
          {
            name: 'cycleId',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'now()',
            isNullable: false,
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'now()',
            isNullable: false,
          },
        ],
      }),
    );

    // Add foreign key constraint
    await queryRunner.createForeignKey(
      'form_templates',
      new TableForeignKey({
        columnNames: ['cycleId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'appraisal_cycles',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    // Add index on cycleId
    await queryRunner.createIndex(
      'form_templates',
      new TableIndex({
        columnNames: ['cycleId'],
        name: 'IDX_form_templates_cycleId',
      }),
    );

    // Add index on createdAt
    await queryRunner.createIndex(
      'form_templates',
      new TableIndex({
        columnNames: ['createdAt'],
        name: 'IDX_form_templates_createdAt',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.dropIndex(
      'form_templates',
      'IDX_form_templates_createdAt',
    );
    await queryRunner.dropIndex('form_templates', 'IDX_form_templates_cycleId');

    // Drop foreign key
    const table = await queryRunner.getTable('form_templates');
    if (table) {
      const foreignKey = table.foreignKeys.find(
        (fk) => fk.columnNames.indexOf('cycleId') !== -1,
      );
      if (foreignKey) {
        await queryRunner.dropForeignKey('form_templates', foreignKey);
      }
    }

    // Drop table
    await queryRunner.dropTable('form_templates', true);
  }
}
