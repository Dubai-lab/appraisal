import { IsString, IsOptional, MinLength, IsUUID } from 'class-validator';

export class CreateAppealDto {
  @IsUUID()
  managerReviewId: string;

  @IsString()
  @MinLength(100)
  statement: string;

  @IsOptional()
  attachmentIds?: string[];
}
