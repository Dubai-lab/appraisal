import { IsOptional, IsString, IsNumber, IsBoolean } from 'class-validator';

export class UpdateEmailSettingsDto {
  @IsOptional()
  @IsString()
  host?: string;

  @IsOptional()
  @IsNumber()
  port?: number;

  @IsOptional()
  @IsString()
  user?: string;

  @IsOptional()
  @IsString()
  password?: string;

  @IsOptional()
  @IsBoolean()
  secure?: boolean;
}
