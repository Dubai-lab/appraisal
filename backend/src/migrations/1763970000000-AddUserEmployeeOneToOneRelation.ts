import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserEmployeeOneToOneRelation1763970000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add a unique constraint on userId in employees table to enforce OneToOne relationship
    await queryRunner.query(
      `ALTER TABLE "employees" ADD CONSTRAINT "UQ_employees_userId" UNIQUE ("userId")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove the unique constraint
    await queryRunner.query(
      `ALTER TABLE "employees" DROP CONSTRAINT "UQ_employees_userId"`,
    );
  }
}
