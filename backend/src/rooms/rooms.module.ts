import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoomMember } from 'src/entities/room-member.entity';
import { Room } from 'src/entities/room.entity';
import { UsersModule } from '../users/users.module';
import {
  RoomAccessGuard,
  RoomAdminGuard,
  RoomOwnerGuard,
} from './guards/room-access.guard';
import { RoomsController } from './rooms.controller';
import { RoomsService } from './rooms.service';

@Module({
  imports: [TypeOrmModule.forFeature([Room, RoomMember]), UsersModule],
  controllers: [RoomsController],
  providers: [RoomsService, RoomAccessGuard, RoomAdminGuard, RoomOwnerGuard],
  exports: [RoomsService],
})
export class RoomsModule {}
