import { IsOptional, IsString, IsUrl, IsPhoneNumber } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  // Rwanda phone numbers: change to ('ZZ') for any country
  @IsOptional()
  @IsPhoneNumber('RW')
  phone?: string;

  @IsOptional()
  @IsUrl()
  profilePhotoUrl?: string;
}
