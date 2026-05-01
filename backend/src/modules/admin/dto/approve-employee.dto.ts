import { IsOptional, IsString } from 'class-validator';

export class ApproveEmployeeDto {
  @IsOptional()
  @IsString()
  welcomeMessage?: string;
}
