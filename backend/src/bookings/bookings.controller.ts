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
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { BookingAccessGuard } from './guards/booking-access.guard';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  create(@Body() createBookingDto: CreateBookingDto, @Req() req: Request) {
    const user = req.user as User;
    return this.bookingsService.create(createBookingDto, user.id);
  }

  @Get()
  findAll(@Req() req: Request) {
    const user = req.user as User;
    return this.bookingsService.findAll(user.id);
  }

  @Get('room/:roomId')
  findByRoom(@Param('roomId') roomId: string, @Req() req: Request) {
    const user = req.user as User;
    return this.bookingsService.findByRoom(roomId, user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.bookingsService.findOne(id);
  }

  @Put(':id')
  @UseGuards(BookingAccessGuard)
  update(@Param('id') id: string, @Body() updateBookingDto: UpdateBookingDto) {
    return this.bookingsService.update(id, updateBookingDto);
  }

  @Delete(':id')
  @UseGuards(BookingAccessGuard)
  remove(@Param('id') id: string) {
    return this.bookingsService.remove(id);
  }
}
