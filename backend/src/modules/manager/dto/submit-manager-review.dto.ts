import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class SubmitManagerReviewDto {
  @IsNumber()
  @IsNotEmpty()
  rating: number;

  @IsOptional()
  @IsString()
  comments?: string;

  @IsOptional()
  @IsString()
  recommendation?: string;
}
