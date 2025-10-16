import { IsISO8601, IsOptional, IsString } from 'class-validator';

export class UpdateBookingDto {
  @IsISO8601()
  @IsOptional()
  startTime?: string;

  @IsISO8601()
  @IsOptional()
  endTime?: string;

  @IsString()
  @IsOptional()
  description?: string;
}
