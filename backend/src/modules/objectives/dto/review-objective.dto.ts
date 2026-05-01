import { IsString, IsEnum, IsOptional, MinLength } from 'class-validator';

export enum ObjectiveReviewAction {
  APPROVE = 'approve',
  REQUEST_REVISION = 'request-revision',
}

export class ReviewObjectiveDto {
  @IsEnum(ObjectiveReviewAction)
  action: ObjectiveReviewAction;

  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'Comment must be at least 3 characters long' })
  comment?: string; // Required if REQUEST_REVISION
}
