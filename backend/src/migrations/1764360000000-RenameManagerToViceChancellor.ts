import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameManagerToViceChancellor1764360000000
  implements MigrationInterface
{
  name = 'RenameManagerToViceChancellor1764360000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // First, delete the 'vice-chancellor' role if it exists (created by seeding)
    await queryRunner.query(
      `DELETE FROM "roles" WHERE "name" = 'vice-chancellor'`,
    );

    // Then rename 'manager' to 'vice-chancellor'
    await queryRunner.query(
      `UPDATE "roles" SET "name" = 'vice-chancellor', "description" = 'Vice Chancellor monitoring all users performance and reviews' WHERE "name" = 'manager'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Rollback: rename 'vice-chancellor' back to 'manager'
    await queryRunner.query(
      `UPDATE "roles" SET "name" = 'manager', "description" = 'Manager overseeing employee appraisals' WHERE "name" = 'vice-chancellor'`,
    );
  }
}
