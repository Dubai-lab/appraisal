import { IsOptional, IsNumber, IsBoolean } from 'class-validator';

export class UpdateSecuritySettingsDto {
  @IsOptional()
  @IsNumber()
  sessionTimeout?: number;

  @IsOptional()
  @IsNumber()
  maxLoginAttempts?: number;

  @IsOptional()
  @IsNumber()
  passwordExpiryDays?: number;

  @IsOptional()
  @IsBoolean()
  requireMfa?: boolean;
}
