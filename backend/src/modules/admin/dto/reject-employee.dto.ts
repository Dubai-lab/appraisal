import { IsNotEmpty, IsString } from 'class-validator';

export class RejectEmployeeDto {
  @IsString()
  @IsNotEmpty()
  reason: string;
}
