import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableColumn,
} from 'typeorm';

export class AddFacultyHierarchy1732600000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create faculties table
    await queryRunner.createTable(
      new Table({
        name: 'faculties',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'name',
            type: 'varchar',
            isUnique: true,
          },
          {
            name: 'code',
            type: 'varchar',
            isUnique: true,
          },
          {
            name: 'description',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'deanId',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'createdAt',
            type: 'timestamptz',
            default: 'now()',
          },
          {
            name: 'updatedAt',
            type: 'timestamptz',
            default: 'now()',
          },
        ],
      }),
      true,
    );

    // Add foreign key for dean
    await queryRunner.createForeignKey(
      'faculties',
      new TableForeignKey({
        columnNames: ['deanId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL',
      }),
    );

    // Add facultyId to departments table
    await queryRunner.addColumn(
      'departments',
      new TableColumn({
        name: 'facultyId',
        type: 'uuid',
        isNullable: true,
      }),
    );

    // Add hod column to departments (rename manager to be more flexible)
    await queryRunner.addColumn(
      'departments',
      new TableColumn({
        name: 'hodId',
        type: 'uuid',
        isNullable: true,
      }),
    );

    // Create foreign key for faculty
    await queryRunner.createForeignKey(
      'departments',
      new TableForeignKey({
        columnNames: ['facultyId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'faculties',
        onDelete: 'SET NULL',
      }),
    );

    // Create foreign key for HOD
    await queryRunner.createForeignKey(
      'departments',
      new TableForeignKey({
        columnNames: ['hodId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL',
      }),
    );

    // Add hierarchy fields to users table
    await queryRunner.addColumn(
      'users',
      new TableColumn({
        name: 'isDean',
        type: 'boolean',
        default: false,
      }),
    );

    await queryRunner.addColumn(
      'users',
      new TableColumn({
        name: 'isHod',
        type: 'boolean',
        default: false,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign keys
    const table = await queryRunner.getTable('faculties');
    const departmentsTable = await queryRunner.getTable('departments');

    // Drop faculty foreign keys
    if (table) {
      const deanFk = table.foreignKeys.find((fk) =>
        fk.columnNames.includes('deanId'),
      );
      if (deanFk) {
        await queryRunner.dropForeignKey('faculties', deanFk);
      }
    }

    // Drop department foreign keys
    if (departmentsTable) {
      const facultyFk = departmentsTable.foreignKeys.find((fk) =>
        fk.columnNames.includes('facultyId'),
      );
      const hodFk = departmentsTable.foreignKeys.find((fk) =>
        fk.columnNames.includes('hodId'),
      );

      if (facultyFk) {
        await queryRunner.dropForeignKey('departments', facultyFk);
      }
      if (hodFk) {
        await queryRunner.dropForeignKey('departments', hodFk);
      }
    }

    // Drop columns
    if (departmentsTable) {
      await queryRunner.dropColumn('departments', 'facultyId');
      await queryRunner.dropColumn('departments', 'hodId');
    }

    const usersTable = await queryRunner.getTable('users');
    if (usersTable) {
      await queryRunner.dropColumn('users', 'isDean');
      await queryRunner.dropColumn('users', 'isHod');
    }

    // Drop faculties table
    await queryRunner.dropTable('faculties', true);
  }
}
