import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsDateString,
  IsNumber,
  IsEnum,
  IsArray,
} from 'class-validator';

export class CreateObjectiveDto {
  @IsUUID()
  @IsNotEmpty()
  cycleId: string;

  @IsOptional()
  @IsUUID()
  employeeId?: string;

  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  category?: 'teaching' | 'research' | 'service' | 'admin' | 'other';

  @IsOptional()
  @IsNumber()
  weight?: number;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsNumber()
  targetValue?: number;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsEnum(['department', 'personal'])
  objectiveType?: 'department' | 'personal';

  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  linkedDepartmentObjectiveIds?: string[];
}
