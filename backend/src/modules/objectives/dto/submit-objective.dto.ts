import { IsString, IsOptional, IsNumber, Min, Max, IsArray, IsUUID, IsEnum } from 'class-validator';

export class SubmitObjectiveDto {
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
  @IsString()
  dueDate?: string;

  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  linkedDepartmentObjectiveIds?: string[] | null;
}
