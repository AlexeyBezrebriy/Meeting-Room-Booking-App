import { IsEmail, IsEnum } from 'class-validator';
import { RoomRole } from 'src/types/common';

export class AddMemberDto {
  @IsEmail()
  email: string;

  @IsEnum(RoomRole)
  role: RoomRole;
}
