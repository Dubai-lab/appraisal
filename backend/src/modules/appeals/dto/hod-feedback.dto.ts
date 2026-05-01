import { IsString, MinLength } from 'class-validator';

export class HodFeedbackDto {
  @IsString()
  @MinLength(10)
  feedback: string;
}