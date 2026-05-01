import { IsOptional, IsString } from 'class-validator';

export class UpdateAppearanceSettingsDto {
  @IsOptional()
  @IsString()
  themeName?: string;

  @IsOptional()
  @IsString()
  primaryColor?: string;

  @IsOptional()
  @IsString()
  logoUrl?: string;

  @IsOptional()
  @IsString()
  schoolName?: string;

  @IsOptional()
  @IsString()
  schoolAddress?: string;
}
