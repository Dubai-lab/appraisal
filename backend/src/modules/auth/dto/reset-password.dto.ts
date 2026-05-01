import { IsString, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @IsString()
  code: string; // 6-digit OTP code

  @IsString()
  @MinLength(6)
  newPassword: string;
}
