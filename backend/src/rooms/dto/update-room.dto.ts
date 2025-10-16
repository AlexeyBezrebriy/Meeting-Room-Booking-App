import { IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateRoomDto {
  @IsString()
  @MinLength(2)
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;
}
