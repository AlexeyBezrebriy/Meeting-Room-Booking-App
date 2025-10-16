import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { RoomsService } from 'src/rooms/rooms.service';
import { AuthenticatedRequest } from 'src/types/express-request.interface';
import { BookingsService } from '../bookings.service';

@Injectable()
export class BookingAccessGuard implements CanActivate {
  constructor(
    private readonly bookingsService: BookingsService,
    private readonly roomsService: RoomsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    const user = request.user;
    const bookingId = request.params.id;

    if (!user || !bookingId) {
      throw new ForbiddenException('Access denied');
    }

    const booking = await this.bookingsService.findOne(bookingId);
    if (!booking) {
      throw new ForbiddenException('Booking not found');
    }

    if (booking.userId === user.id) {
      return true;
    }

    const isAdmin = await this.roomsService.isAdmin(booking.roomId, user.id);
    if (isAdmin) {
      return true;
    }

    throw new ForbiddenException(
      'You do not have permission to modify this booking',
    );
  }
}
