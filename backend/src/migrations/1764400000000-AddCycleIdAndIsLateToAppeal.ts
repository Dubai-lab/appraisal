import { MigrationInterface, QueryRunner, TableColumn, TableForeignKey } from "typeorm";

export class AddCycleIdAndIsLateToAppeal1764400000000 implements MigrationInterface {
    name = 'AddCycleIdAndIsLateToAppeal1764400000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add cycleId column
        await queryRunner.addColumn('appeals', new TableColumn({
            name: 'cycleId',
            type: 'uuid',
            isNullable: false,
        }));

        // Add foreign key constraint for cycleId
        await queryRunner.createForeignKey('appeals', new TableForeignKey({
            columnNames: ['cycleId'],
            referencedColumnNames: ['id'],
            referencedTableName: 'appraisal_cycles',
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE',
        }));

        // Add isLate column
        await queryRunner.addColumn('appeals', new TableColumn({
            name: 'isLate',
            type: 'boolean',
            isNullable: false,
            default: false,
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop foreign key
        const table = await queryRunner.getTable('appeals');
        if (table) {
            const foreignKey = table.foreignKeys.find(fk => fk.columnNames.indexOf('cycleId') !== -1);
            if (foreignKey) {
                await queryRunner.dropForeignKey('appeals', foreignKey);
            }
        }

        // Drop columns
        await queryRunner.dropColumn('appeals', 'cycleId');
        await queryRunner.dropColumn('appeals', 'isLate');
    }
}
