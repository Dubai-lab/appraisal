import {
  IsString,
  IsOptional,
  IsNumber,
  Min,
  Max,
  IsArray,
  ValidateNested,
  IsDateString,
  IsUUID,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';

export class BulkObjectiveItemDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(['teaching', 'research', 'service', 'admin', 'other'])
  category: 'teaching' | 'research' | 'service' | 'admin' | 'other';

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  weight?: number;

  @IsOptional()
  @IsNumber()
  targetValue?: number;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  linkedDepartmentObjectiveIds?: string[];
}

export class SubmitObjectivesBulkDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkObjectiveItemDto)
  objectives: BulkObjectiveItemDto[];
}
