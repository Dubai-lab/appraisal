import { MigrationInterface, QueryRunner } from "typeorm";

export class AddEmployeeNameAndEmail1763936027227 implements MigrationInterface {
    name = 'AddEmployeeNameAndEmail1763936027227'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "employees" ADD "firstName" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "employees" ADD "lastName" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "employees" ADD "email" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "employees" ADD CONSTRAINT "UQ_765bc1ac8967533a04c74a9f6af" UNIQUE ("email")`);
        await queryRunner.query(`ALTER TABLE "employees" ADD "createdById" uuid`);
        await queryRunner.query(`ALTER TABLE "employees" DROP CONSTRAINT "FK_737991e10350d9626f592894cef"`);
        await queryRunner.query(`ALTER TABLE "employees" DROP CONSTRAINT "REL_737991e10350d9626f592894ce"`);
        await queryRunner.query(`ALTER TABLE "employees" ADD CONSTRAINT "FK_737991e10350d9626f592894cef" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "employees" ADD CONSTRAINT "FK_45f219c2096d2e54c0db0ff63f8" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "employees" DROP CONSTRAINT "FK_45f219c2096d2e54c0db0ff63f8"`);
        await queryRunner.query(`ALTER TABLE "employees" DROP CONSTRAINT "FK_737991e10350d9626f592894cef"`);
        await queryRunner.query(`ALTER TABLE "employees" ADD CONSTRAINT "REL_737991e10350d9626f592894ce" UNIQUE ("userId")`);
        await queryRunner.query(`ALTER TABLE "employees" ADD CONSTRAINT "FK_737991e10350d9626f592894cef" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "employees" DROP COLUMN "createdById"`);
        await queryRunner.query(`ALTER TABLE "employees" DROP CONSTRAINT "UQ_765bc1ac8967533a04c74a9f6af"`);
        await queryRunner.query(`ALTER TABLE "employees" DROP COLUMN "email"`);
        await queryRunner.query(`ALTER TABLE "employees" DROP COLUMN "lastName"`);
        await queryRunner.query(`ALTER TABLE "employees" DROP COLUMN "firstName"`);
    }

}
