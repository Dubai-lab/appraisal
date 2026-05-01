import {
  IsString,
  IsOptional,
  IsArray,
} from 'class-validator';
import { FormQuestionDto } from './create-form-template.dto';

export class UpdateFormTemplateDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  questions?: FormQuestionDto[];
}
