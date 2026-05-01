import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
  Table,
} from 'typeorm';

export class ConvertHodToManyToMany1764420000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create a join table for HOD-Department relationship
    await queryRunner.createTable(
      new Table({
        name: 'department_hods',
        columns: [
          {
            name: 'departmentId',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'userId',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
        foreignKeys: [
          {
            columnNames: ['departmentId'],
            referencedColumnNames: ['id'],
            referencedTableName: 'departments',
            onDelete: 'CASCADE',
          },
          {
            columnNames: ['userId'],
            referencedColumnNames: ['id'],
            referencedTableName: 'users',
            onDelete: 'CASCADE',
          },
        ],
      }),
      true,
    );

    // Migrate existing hodId data to the join table
    await queryRunner.query(
      `INSERT INTO "department_hods" ("departmentId", "userId") 
       SELECT id, "hodId" FROM departments 
       WHERE "hodId" IS NOT NULL`,
    );

    // Drop the old hodId foreign key
    const table = await queryRunner.getTable('departments');
    if (table) {
      const hodFk = table.foreignKeys.find((fk) =>
        fk.columnNames.includes('hodId'),
      );
      if (hodFk) {
        await queryRunner.dropForeignKey('departments', hodFk);
      }
    }

    // Drop the old hodId column
    await queryRunner.dropColumn('departments', 'hodId');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Recreate the hodId column
    await queryRunner.addColumn(
      'departments',
      new TableColumn({
        name: 'hodId',
        type: 'uuid',
        isNullable: true,
      }),
    );

    // Restore data from join table (take the first HOD if multiple exist)
    await queryRunner.query(
      `UPDATE departments d SET "hodId" = (
        SELECT dh."userId" FROM "department_hods" dh 
        WHERE dh."departmentId" = d.id 
        LIMIT 1
      )`,
    );

    // Recreate the foreign key
    await queryRunner.createForeignKey(
      'departments',
      new TableForeignKey({
        columnNames: ['hodId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL',
      }),
    );

    // Drop the join table
    await queryRunner.dropTable('department_hods', true);
  }
}
