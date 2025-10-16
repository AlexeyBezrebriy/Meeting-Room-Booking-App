import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { User } from 'src/entities/user.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AddMemberDto } from './dto/add-member.dto';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import {
  RoomAccessGuard,
  RoomAdminGuard,
  RoomOwnerGuard,
} from './guards/room-access.guard';
import { RoomsService } from './rooms.service';

@Controller('rooms')
@UseGuards(JwtAuthGuard)
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Post()
  create(@Body() createRoomDto: CreateRoomDto, @Req() req: Request) {
    const user = req.user as User;
    return this.roomsService.create(createRoomDto, user.id);
  }

  @Get()
  findAll(@Req() req: Request) {
    const user = req.user as User;
    return this.roomsService.findAll(user.id);
  }

  @Get(':id')
  @UseGuards(RoomAccessGuard)
  findOne(@Param('id') id: string) {
    return this.roomsService.findOne(id);
  }

  @Put(':id')
  @UseGuards(RoomAdminGuard)
  update(@Param('id') id: string, @Body() updateRoomDto: UpdateRoomDto) {
    return this.roomsService.update(id, updateRoomDto);
  }

  @Delete(':id')
  @UseGuards(RoomOwnerGuard)
  remove(@Param('id') id: string) {
    return this.roomsService.remove(id);
  }

  @Post(':id/members')
  @UseGuards(RoomOwnerGuard)
  addMember(@Param('id') id: string, @Body() addMemberDto: AddMemberDto) {
    return this.roomsService.addMember(id, addMemberDto);
  }

  @Delete(':id/members/:memberId')
  @UseGuards(RoomOwnerGuard)
  removeMember(@Param('id') id: string, @Param('memberId') memberId: string) {
    return this.roomsService.removeMember(id, memberId);
  }
}
