import {
  IsString,
  IsEnum,
  IsOptional,
  IsBoolean,
  MinLength,
} from 'class-validator';

export class CreateDeanReviewDto {
  @IsString()
  @MinLength(50)
  comments: string;

  @IsEnum([
    'consistent',
    'rating-too-high',
    'rating-too-low',
    'recommendation-harsh',
    'other',
  ])
  consistencyCheck: string;

  @IsOptional()
  @IsEnum(['promote', 'retain', 'train', 'PIP', 'dismiss'])
  recommendationOverride?: string;

  @IsOptional()
  @IsString()
  @MinLength(20)
  overrideJustification?: string;

  @IsOptional()
  @IsBoolean()
  flagForAppeal?: boolean;

  @IsOptional()
  @IsBoolean()
  flagForHRAction?: boolean;
}
