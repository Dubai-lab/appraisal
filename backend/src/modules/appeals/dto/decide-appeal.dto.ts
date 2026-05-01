import {
  IsString,
  IsEnum,
  IsOptional,
  MinLength,
  IsNumber,
  Min,
  Max,
} from 'class-validator';

export class DecideAppealDto {
  @IsEnum(['approved', 'rejected', 'overturned'])
  status: string;

  @IsString()
  @MinLength(50)
  decisionJustification: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  newRating?: number;

  @IsOptional()
  @IsEnum(['promote', 'retain', 'train', 'PIP', 'dismiss'])
  newRecommendation?: string;
}
