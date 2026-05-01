import { MigrationInterface, QueryRunner } from 'typeorm';

export class DeleteCorruptedFormTemplates1732887200000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Delete form templates with empty questions arrays
    await queryRunner.query(
      `DELETE FROM form_templates WHERE questions = '[[],[],[]]' OR questions = '[]'`,
    );

    console.log('✅ Deleted corrupted form templates with empty questions');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // No rollback needed for this cleanup migration
    console.log('ℹ️  Rollback not available for cleanup migration');
  }
}
