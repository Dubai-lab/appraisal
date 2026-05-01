import { IsString, IsOptional, IsUUID } from 'class-validator';

export class CreateFacultyDto {
  @IsString()
  name: string;

  @IsString()
  code: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsUUID()
  @IsOptional()
  deanId?: string;
}
