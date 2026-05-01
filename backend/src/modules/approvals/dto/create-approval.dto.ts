import { IsEnum, IsUUID } from 'class-validator';

export class CreateApprovalDto {
  @IsUUID()
  managerReviewId: string;

  @IsEnum(['promote', 'PIP', 'dismiss', 'transfer'])
  actionType: string;
}
