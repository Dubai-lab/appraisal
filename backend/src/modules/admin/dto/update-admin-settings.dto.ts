import {
  IsOptional,
  IsString,
  IsNumber,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';

export class UpdateAdminSettingsDto {
  @IsOptional()
  @IsString()
  systemName?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  maxUploadSize?: number;

  @IsOptional()
  @IsBoolean()
  enableAutoNotifications?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(30)
  autoNotificationDays?: number;

  @IsOptional()
  @IsNumber()
  @Min(5)
  @Max(480)
  sessionTimeout?: number;

  @IsOptional()
  @IsBoolean()
  enableAuditLogging?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(365)
  logRetentionDays?: number;

  @IsOptional()
  @IsBoolean()
  maintenanceMode?: boolean;
}
