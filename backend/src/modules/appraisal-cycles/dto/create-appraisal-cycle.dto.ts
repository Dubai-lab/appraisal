import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsObject,
  IsArray,
  IsUUID,
} from 'class-validator';

export class CreateAppraisalCycleDto {
  @IsString()
  @IsNotEmpty()
  name: string; // e.g., "2025 Annual Appraisal"

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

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
  @IsObject()
  weights?: Record<string, number>; // { teaching: 40, research: 30, service: 20 }

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  departmentIds?: string[]; // IDs of departments this cycle is assigned to

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  facultyIds?: string[]; // IDs of faculties this cycle is assigned to
}
