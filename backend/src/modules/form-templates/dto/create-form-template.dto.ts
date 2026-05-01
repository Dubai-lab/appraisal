import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsEnum,
  IsBoolean,
  IsNumber,
} from 'class-validator';

export class ValidationRulesDto {
  @IsOptional()
  @IsNumber()
  minLength?: number;

  @IsOptional()
  @IsNumber()
  maxLength?: number;

  @IsOptional()
  @IsNumber()
  min?: number;

  @IsOptional()
  @IsNumber()
  max?: number;

  @IsOptional()
  @IsString()
  pattern?: string;

  @IsOptional()
  @IsString()
  errorMessage?: string;

  // FILE VALIDATION
  @IsOptional()
  @IsArray()
  acceptedFileTypes?: string[]; // ['pdf', 'docx']

  @IsOptional()
  @IsNumber()
  maxFileSize?: number; // in MB

  @IsOptional()
  @IsNumber()
  maxFiles?: number;
}

export class FormQuestionDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsString()
  @IsNotEmpty()
  label: string;

  @IsEnum(['text', 'textarea', 'number', 'rating', 'checkbox', 'select'])
  type: string;

  @IsBoolean()
  required: boolean;

  @IsNumber()
  order: number;

  @IsOptional()
  @IsArray()
  options?: string[];

  @IsOptional()
  @IsString()
  helpText?: string;

  @IsOptional()
  validation?: ValidationRulesDto;
}

export class CreateFormTemplateDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsArray()
  @IsNotEmpty()
  questions: FormQuestionDto[];
}
