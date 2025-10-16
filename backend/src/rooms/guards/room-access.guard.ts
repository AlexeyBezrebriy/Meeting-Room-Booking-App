import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { User } from 'src/entities/user.entity';
import { AuthenticatedRequest } from 'src/types/express-request.interface';
import { RoomsService } from '../rooms.service';

export const ROOM_ACCESS_KEY = 'roomAccess';

@Injectable()
export class RoomAccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly roomsService: RoomsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user: User = request.user;
    const roomId = request.params.id;

    if (!user || !roomId) {
      throw new ForbiddenException('Access denied');
    }

    const hasAccess = await this.roomsService.hasAccess(roomId, user.id);
    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this room');
    }

    return true;
  }
}

@Injectable()
export class RoomAdminGuard implements CanActivate {
  constructor(private readonly roomsService: RoomsService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user: User = request.user;
    const roomId = request.params.id;

    if (!user || !roomId) {
      throw new ForbiddenException('Access denied');
    }

    const isAdmin = await this.roomsService.isAdmin(roomId, user.id);
    if (!isAdmin) {
      throw new ForbiddenException(
        'Only room owner or admin can perform this action',
      );
    }

    return true;
  }
}

@Injectable()
export class RoomOwnerGuard implements CanActivate {
  constructor(private readonly roomsService: RoomsService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user: User = request.user;
    const roomId = request.params.id;

    if (!user || !roomId) {
      throw new ForbiddenException('Access denied');
    }

    const isOwner = await this.roomsService.isOwner(roomId, user.id);
    if (!isOwner) {
      throw new ForbiddenException('Only room owner can perform this action');
    }

    return true;
  }
}
