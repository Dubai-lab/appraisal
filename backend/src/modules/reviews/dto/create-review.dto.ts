import {
  IsUUID,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsString,
  IsBoolean,
} from 'class-validator';

export class CreateManagerReviewDto {
  @IsUUID()
  @IsNotEmpty()
  selfReviewId: string;

  @IsOptional()
  @IsNumber()
  rating?: number; // 1-5

  @IsOptional()
  @IsString()
  comments?: string;

  @IsOptional()
  @IsString()
  recommendation?: string; // promote, retain, train, pip

  @IsOptional()
  @IsString()
  strengths?: string;

  @IsOptional()
  @IsString()
  areasForImprovement?: string;
}

export class CreatePeerReviewDto {
  @IsUUID()
  @IsNotEmpty()
  objectiveId: string;

  @IsOptional()
  @IsNumber()
  rating?: number;

  @IsOptional()
  @IsString()
  comments?: string;

  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean;
}
