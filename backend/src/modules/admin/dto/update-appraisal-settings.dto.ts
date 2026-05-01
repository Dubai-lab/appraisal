import { IsOptional, IsString, IsDateString } from 'class-validator';

export class UpdateAppraisalSettingsDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsString()
  status?: string;
}
