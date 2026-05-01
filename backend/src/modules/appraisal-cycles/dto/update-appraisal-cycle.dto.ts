import { IsString, IsOptional, IsDateString, IsObject, IsArray, IsUUID } from 'class-validator';

export class UpdateAppraisalCycleDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsDateString()
  selfReviewDeadline?: string;

  @IsOptional()
  @IsDateString()
  managerReviewDeadline?: string;

  @IsOptional()
  @IsDateString()
  appealDeadline?: string;

  @IsOptional()
  @IsString()
  status?: 'draft' | 'active' | 'closed';

  @IsOptional()
  @IsObject()
  weights?: Record<string, number>;

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  departmentIds?: string[]; // Update departments assigned to this cycle

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  facultyIds?: string[]; // Update faculties assigned to this cycle
}
