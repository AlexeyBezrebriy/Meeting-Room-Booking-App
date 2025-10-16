import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RoomMember } from 'src/entities/room-member.entity';
import { Room } from 'src/entities/room.entity';
import { RoomRole } from 'src/types/common';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service';
import { AddMemberDto } from './dto/add-member.dto';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room)
    private readonly roomsRepository: Repository<Room>,
    @InjectRepository(RoomMember)
    private readonly roomMembersRepository: Repository<RoomMember>,
    private readonly usersService: UsersService,
  ) {}

  async create(createRoomDto: CreateRoomDto, userId: string): Promise<Room> {
    const room = this.roomsRepository.create({
      ...createRoomDto,
      ownerId: userId,
    });

    return await this.roomsRepository.save(room);
  }

  async findAll(userId: string): Promise<Room[]> {
    const rooms = await this.roomsRepository
      .createQueryBuilder('room')
      .leftJoinAndSelect('room.owner', 'owner')
      .leftJoinAndSelect('room.members', 'members')
      .leftJoinAndSelect('members.user', 'memberUser')
      .where('room.ownerId = :userId', { userId })
      .orWhere('members.userId = :userId', { userId })
      .getMany();

    return rooms;
  }

  async findOne(id: string): Promise<Room> {
    const room = await this.roomsRepository.findOne({
      where: { id },
      relations: ['owner', 'members', 'members.user'],
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    return room;
  }

  async update(id: string, updateRoomDto: UpdateRoomDto): Promise<Room> {
    const room = await this.findOne(id);

    Object.assign(room, updateRoomDto);

    return await this.roomsRepository.save(room);
  }

  async remove(id: string): Promise<void> {
    const room = await this.findOne(id);
    await this.roomsRepository.remove(room);
  }

  async addMember(
    roomId: string,
    addMemberDto: AddMemberDto,
  ): Promise<RoomMember> {
    const room = await this.findOne(roomId);
    const user = await this.usersService.findByEmail(addMemberDto.email);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (room.ownerId === user.id) {
      throw new BadRequestException('Owner cannot be added as a member');
    }

    const existingMember = await this.roomMembersRepository.findOne({
      where: { roomId, userId: user.id },
    });

    if (existingMember) {
      throw new ConflictException('User is already a member of this room');
    }

    const member = this.roomMembersRepository.create({
      roomId,
      userId: user.id,
      role: addMemberDto.role,
    });

    return await this.roomMembersRepository.save(member);
  }

  async removeMember(roomId: string, memberId: string): Promise<void> {
    const member = await this.roomMembersRepository.findOne({
      where: { id: memberId, roomId },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    await this.roomMembersRepository.remove(member);
  }

  async hasAccess(roomId: string, userId: string): Promise<boolean> {
    const room = await this.roomsRepository.findOne({
      where: { id: roomId },
      relations: ['members'],
    });

    if (!room) {
      return false;
    }

    if (room.ownerId === userId) {
      return true;
    }

    return room.members.some((member) => member.userId === userId);
  }

  async isAdmin(roomId: string, userId: string): Promise<boolean> {
    const room = await this.roomsRepository.findOne({
      where: { id: roomId },
      relations: ['members'],
    });

    if (!room) {
      return false;
    }

    if (room.ownerId === userId) {
      return true;
    }

    const member = room.members.find((m) => m.userId === userId);
    return member?.role === RoomRole.ADMIN;
  }

  async isOwner(roomId: string, userId: string): Promise<boolean> {
    const room = await this.roomsRepository.findOne({
      where: { id: roomId },
    });

    return room?.ownerId === userId;
  }
}
