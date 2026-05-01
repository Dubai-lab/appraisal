import {
  IsOptional,
  IsString,
  IsDateString,
  IsNumber,
} from 'class-validator';

export class UpdateObjectiveDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  category?: 'teaching' | 'research' | 'service' | 'admin' | 'other';

  @IsOptional()
  @IsNumber()
  weight?: number;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsString()
  status?: 'open' | 'in_progress' | 'completed';

  @IsOptional()
  @IsNumber()
  targetValue?: number;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsString()
  approvalStatus?: 'draft' | 'pending-approval' | 'approved' | 'revision-requested' | 'final';
}
