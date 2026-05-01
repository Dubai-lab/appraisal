import { IsEnum, IsOptional, IsString } from 'class-validator';

export class DecideApprovalDto {
  @IsEnum(['approved', 'rejected'])
  status: string;

  @IsOptional()
  @IsString()
  approvalNotes?: string;

  @IsOptional()
  @IsString()
  rejectionReason?: string;
}
