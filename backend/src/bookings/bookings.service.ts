import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Booking } from 'src/entities/booking.entity';
import { Repository } from 'typeorm';
import { RoomsService } from '../rooms/rooms.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingsRepository: Repository<Booking>,
    private readonly roomsService: RoomsService,
  ) {}

  async create(
    createBookingDto: CreateBookingDto,
    userId: string,
  ): Promise<Booking> {
    const { roomId, startTime, endTime, description } = createBookingDto;

    const hasAccess = await this.roomsService.hasAccess(roomId, userId);
    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this room');
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (start >= end) {
      throw new BadRequestException('End time must be after start time');
    }

    if (start < new Date()) {
      throw new BadRequestException('Cannot create booking in the past');
    }

    const hasConflict = await this.checkConflict(roomId, start, end);
    if (hasConflict) {
      throw new ConflictException('This time slot is already booked');
    }

    const booking = this.bookingsRepository.create({
      roomId,
      userId,
      startTime: start,
      endTime: end,
      description,
    });

    return await this.bookingsRepository.save(booking);
  }

  async findAll(userId: string): Promise<Booking[]> {
    return await this.bookingsRepository.find({
      where: { userId },
      relations: ['room', 'room.owner', 'user'],
      order: { startTime: 'ASC' },
    });
  }

  async findByRoom(roomId: string, userId: string): Promise<Booking[]> {
    const hasAccess = await this.roomsService.hasAccess(roomId, userId);
    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this room');
    }

    return await this.bookingsRepository.find({
      where: { roomId },
      relations: ['user', 'room'],
      order: { startTime: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Booking> {
    const booking = await this.bookingsRepository.findOne({
      where: { id },
      relations: ['room', 'user'],
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return booking;
  }

  async update(
    id: string,
    updateBookingDto: UpdateBookingDto,
  ): Promise<Booking> {
    const booking = await this.findOne(id);

    const startTime = updateBookingDto.startTime
      ? new Date(updateBookingDto.startTime)
      : booking.startTime;
    const endTime = updateBookingDto.endTime
      ? new Date(updateBookingDto.endTime)
      : booking.endTime;

    if (startTime >= endTime) {
      throw new BadRequestException('End time must be after start time');
    }

    const hasConflict = await this.checkConflict(
      booking.roomId,
      startTime,
      endTime,
      booking.id,
    );
    if (hasConflict) {
      throw new ConflictException('This time slot is already booked');
    }

    Object.assign(booking, {
      startTime,
      endTime,
      description: updateBookingDto.description ?? booking.description,
    });

    return await this.bookingsRepository.save(booking);
  }

  async remove(id: string): Promise<void> {
    const booking = await this.findOne(id);
    await this.bookingsRepository.remove(booking);
  }

  private async checkConflict(
    roomId: string,
    startTime: Date,
    endTime: Date,
    excludeBookingId?: string,
  ): Promise<boolean> {
    const queryBuilder = this.bookingsRepository
      .createQueryBuilder('booking')
      .where('booking.roomId = :roomId', { roomId })
      .andWhere(
        '((booking.startTime < :endTime AND booking.endTime > :startTime))',
        { startTime, endTime },
      );

    if (excludeBookingId) {
      queryBuilder.andWhere('booking.id != :excludeBookingId', {
        excludeBookingId,
      });
    }

    const conflictingBooking = await queryBuilder.getOne();
    return !!conflictingBooking;
  }
}
