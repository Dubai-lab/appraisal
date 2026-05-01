import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class HodAgreementDto {
  @IsBoolean()
  agreed: boolean;

  @IsOptional()
  @IsString()
  comments?: string;
}