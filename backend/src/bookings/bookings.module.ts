import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Booking } from 'src/entities/booking.entity';
import { RoomsModule } from '../rooms/rooms.module';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { BookingAccessGuard } from './guards/booking-access.guard';

@Module({
  imports: [TypeOrmModule.forFeature([Booking]), RoomsModule],
  controllers: [BookingsController],
  providers: [BookingsService, BookingAccessGuard],
  exports: [BookingsService],
})
export class BookingsModule {}
