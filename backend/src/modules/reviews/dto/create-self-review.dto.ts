import {
  IsUUID,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsArray,
  IsObject,
  IsEnum,
} from 'class-validator';

export class CreateSelfReviewDto {
  @IsUUID()
  @IsNotEmpty()
  employeeId: string;

  @IsUUID()
  @IsNotEmpty()
  cycleId: string;

  @IsOptional()
  @IsString()
  narrative?: string;

  @IsOptional()
  @IsString()
  achievements?: string;

  @IsOptional()
  @IsString()
  challenges?: string;

  @IsOptional()
  @IsString()
  trainingRequests?: string;

  @IsOptional()
  @IsArray()
  evidenceIds?: string[];

  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  objectiveIds?: string[];

  @IsOptional()
  @IsObject()
  formResponses?: Record<string, any>;

  @IsOptional()
  @IsEnum(['draft', 'submitted', 'approved', 'rejected'])
  status?: 'draft' | 'submitted' | 'approved' | 'rejected';
}
