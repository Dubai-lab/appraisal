import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsNumber,
} from 'class-validator';

export class CreateKpiDto {
  @IsUUID()
  @IsNotEmpty()
  objectiveId: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsOptional()
  @IsString()
  kpiType?: 'rating' | 'percentage' | 'count' | 'scale';

  @IsOptional()
  @IsString()
  targetValue?: string;

  @IsOptional()
  @IsString()
  unit?: string; // e.g., "%", "count", "rating"

  @IsOptional()
  @IsNumber()
  weight?: number;
}
