import {
  IsOptional,
  IsString,
  IsNumber,
} from 'class-validator';

export class UpdateKpiDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  kpiType?: 'rating' | 'percentage' | 'count' | 'scale';

  @IsOptional()
  @IsString()
  targetValue?: string;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsNumber()
  weight?: number;

  @IsOptional()
  @IsNumber()
  progress?: number;
}
