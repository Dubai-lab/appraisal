import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FormTemplate } from './entities/form-template.entity';
import { CreateFormTemplateDto } from './dto/create-form-template.dto';
import { UpdateFormTemplateDto } from './dto/update-form-template.dto';

@Injectable()
export class FormTemplatesService {
  private readonly logger = new Logger(FormTemplatesService.name);

  constructor(
    @InjectRepository(FormTemplate)
    private readonly templateRepo: Repository<FormTemplate>,
  ) {}

  // Create template for a cycle
  async create(
    cycleId: string,
    dto: CreateFormTemplateDto,
  ): Promise<FormTemplate> {
    this.logger.log(`[FormTemplates.create] Creating template: ${dto.name}`);
    this.logger.log(
      `[FormTemplates.create] Question count: ${dto.questions?.length || 0}`,
    );

    if (!dto.name) {
      throw new BadRequestException('Template name is required');
    }

    if (
      !dto.questions ||
      !Array.isArray(dto.questions) ||
      dto.questions.length === 0
    ) {
      throw new BadRequestException('At least one question is required');
    }

    // Validate questions
    for (let i = 0; i < dto.questions.length; i++) {
      const q = dto.questions[i];
      if (!q || typeof q !== 'object') {
        throw new BadRequestException(`Question ${i + 1} is invalid`);
      }
      if (!q.label || typeof q.label !== 'string' || q.label.trim() === '') {
        throw new BadRequestException(`Question ${i + 1} must have a label`);
      }
      if (!q.type || typeof q.type !== 'string') {
        throw new BadRequestException(`Question ${i + 1} must have a type`);
      }
    }

    // Log each question
    dto.questions.forEach((q, i) => {
      this.logger.log(
        `[FormTemplates.create] Q${i + 1}: id=${q.id}, label="${q.label}", type=${q.type}, required=${q.required}`,
      );
    });

    // Validate file upload questions have proper configuration
    this.validateFileUploadQuestions(dto.questions);

    // Convert DTO objects to plain objects to avoid serialization issues with TypeORM
    const plainQuestions = dto.questions.map((q) => ({
      id: q.id,
      label: q.label,
      type: q.type,
      required: q.required,
      order: q.order,
      options: q.options || [],
      helpText: q.helpText || '',
      validation: q.validation || {},
    }));

    const template = this.templateRepo.create({
      cycleId,
      name: dto.name,
      description: dto.description,
      questions: plainQuestions,
    });

    this.logger.log(
      `[FormTemplates.create] About to save template with questions: ${JSON.stringify(template.questions)}`,
    );

    const saved = await this.templateRepo.save(template);

    this.logger.log(
      `[FormTemplates.create] Template saved with ID: ${saved.id}`,
    );
    this.logger.log(
      `[FormTemplates.create] Saved questions count: ${saved.questions?.length || 0}`,
    );
    this.logger.log(
      `[FormTemplates.create] Saved questions JSON: ${JSON.stringify(saved.questions)}`,
    );

    return saved;
  }

  // Get all templates for a cycle
  async findByCycle(cycleId: string): Promise<FormTemplate[]> {
    const templates = await this.templateRepo.find({
      where: { cycleId },
      order: { createdAt: 'DESC' },
    });

    this.logger.debug(
      `Found ${templates.length} templates for cycle ${cycleId}`,
    );

    // Ensure questions are properly formatted
    return templates.map((template) => {
      const normalized = {
        ...template,
        questions: this.normalizeQuestions(template.questions),
      };
      this.logger.debug(
        `Template ${template.id}: ${normalized.questions.length} questions`,
      );
      if (normalized.questions.length > 0) {
        this.logger.debug(
          `Q1: type=${normalized.questions[0].type}, label=${normalized.questions[0].label}`,
        );
      }
      return normalized;
    });
  }

  // Get single template
  async findOne(id: string): Promise<FormTemplate> {
    const template = await this.templateRepo.findOne({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException('Form template not found');
    }

    this.logger.log(
      `Retrieved template ${id}: questions=${JSON.stringify(template.questions)}`,
    );

    // Ensure questions are properly formatted
    return {
      ...template,
      questions: this.normalizeQuestions(template.questions),
    };
  }

  // Update template
  async update(id: string, dto: UpdateFormTemplateDto): Promise<FormTemplate> {
    const template = await this.findOne(id);

    if (dto.questions) {
      this.validateFileUploadQuestions(dto.questions);
      // Convert DTO objects to plain objects to avoid serialization issues
      dto.questions = dto.questions.map((q: any) => ({
        id: q.id,
        label: q.label,
        type: q.type,
        required: q.required,
        order: q.order,
        options: q.options || [],
        helpText: q.helpText || '',
        validation: q.validation || {},
      }));
    }

    Object.assign(template, dto);
    return await this.templateRepo.save(template);
  }

  // Delete template
  async delete(id: string): Promise<void> {
    await this.findOne(id); // Verify template exists before deleting
    await this.templateRepo.delete(id);
  }

  // Get template with cycle details
  async findOneWithCycle(id: string): Promise<FormTemplate> {
    const template = await this.templateRepo.findOne({
      where: { id },
      relations: ['cycle'],
    });

    if (!template) {
      throw new NotFoundException('Form template not found');
    }

    // Ensure questions are properly formatted
    return {
      ...template,
      questions: this.normalizeQuestions(template.questions),
    };
  }

  // Validate form responses against template
  async validateResponses(
    templateId: string,
    responses: Record<string, any>,
  ): Promise<{ valid: boolean; errors: Record<string, string> }> {
    const template = await this.findOne(templateId);
    const errors: Record<string, string> = {};

    for (const question of template.questions) {
      const value = responses[question.id];

      // Required field validation
      if (question.required) {
        if (
          value === undefined ||
          value === null ||
          (typeof value === 'string' && value.trim() === '') ||
          (Array.isArray(value) && value.length === 0)
        ) {
          errors[question.id] = `${question.label} is required`;
          continue;
        }
      }

      if (!value) continue; // Skip further validation if empty and not required

      // Type-specific validation
      if (question.type === 'number') {
        const num = Number(value);
        if (isNaN(num)) {
          errors[question.id] = `${question.label} must be a number`;
        } else if (
          question.validation?.min !== undefined &&
          num < question.validation.min
        ) {
          errors[question.id] = `Minimum value is ${question.validation.min}`;
        } else if (
          question.validation?.max !== undefined &&
          num > question.validation.max
        ) {
          errors[question.id] = `Maximum value is ${question.validation.max}`;
        }
      }

      if (
        (question.type === 'text' || question.type === 'textarea') &&
        typeof value === 'string'
      ) {
        if (
          question.validation?.minLength &&
          value.length < question.validation.minLength
        ) {
          errors[question.id] =
            `Minimum ${question.validation.minLength} characters required`;
        }
        if (
          question.validation?.maxLength &&
          value.length > question.validation.maxLength
        ) {
          errors[question.id] =
            `Maximum ${question.validation.maxLength} characters allowed`;
        }
      }

      if (question.type === 'rating') {
        const numValue = Number(value);
        if (isNaN(numValue) || numValue < 1 || numValue > 5) {
          errors[question.id] =
            `${question.label} must be a rating between 1 and 5`;
        }
      }
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors,
    };
  }

  // Validate file upload questions configuration
  private validateFileUploadQuestions(questions: any[]): void {
    // File uploads are no longer part of form questions
    // They are handled separately as attachments
    return;
  }

  // Normalize questions from DB to ensure all properties are present
  private normalizeQuestions(questions: any): any[] {
    if (!questions) return [];

    // If questions is a string, parse it
    if (typeof questions === 'string') {
      try {
        const parsed = JSON.parse(questions);
        return this.normalizeQuestionsArray(parsed);
      } catch (e) {
        this.logger.error(`Failed to parse questions string: ${e.message}`);
        return [];
      }
    }

    // If it's an array, normalize it
    if (Array.isArray(questions)) {
      return this.normalizeQuestionsArray(questions);
    }

    // If it's an object, try to extract array
    if (typeof questions === 'object' && questions !== null) {
      if (Array.isArray(questions)) {
        return this.normalizeQuestionsArray(questions);
      }
    }

    return [];
  }

  private normalizeQuestionsArray(questions: any[]): any[] {
    return questions.map((q, index) => {
      // Ensure type is properly preserved from the question object
      let type = q.type;
      if (!type || typeof type !== 'string') {
        // Only default to 'text' if type is completely missing
        type = 'text';
      }

      return {
        id: String(q.id || `q-${index}`),
        label: String(q.label || `Question ${index + 1}`),
        type: type, // Use the preserved or defaulted type
        required: Boolean(q.required ?? false),
        order: Number(q.order ?? index + 1),
        options: Array.isArray(q.options) ? q.options : [],
        helpText: String(q.helpText || ''),
        validation:
          q.validation && typeof q.validation === 'object' ? q.validation : {},
      };
    });
  }
}
