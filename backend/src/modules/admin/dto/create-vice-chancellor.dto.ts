import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateViceChancellorDto {
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsOptional()
  @IsString()
  phone?: string;
}
