import { IsString, IsOptional, IsNumber, IsIn, MinLength, Max, Min } from 'class-validator';

export class DeanDecisionDto {
  @IsString()
  @MinLength(10)
  decision: string;

  @IsIn(['uphold', 'overturn', 'modify'])
  action: 'uphold' | 'overturn' | 'modify';

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  newRating?: number;

  @IsOptional()
  @IsIn(['promote', 'retain', 'train', 'PIP', 'dismiss'])
  newRecommendation?: 'promote' | 'retain' | 'train' | 'PIP' | 'dismiss';

  @IsString()
  @MinLength(10)
  finalJustification: string;
}