import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { Observable } from 'rxjs';
import { JWTPayload } from './jwt-payload';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const user: JWTPayload = request.user; // Assuming user is attached by an AuthGuard
    if (!user) return false;

    if (!user.role || user.role !== Role.ADMIN)
      throw new ForbiddenException('Access Denied');
    return true;
  }
}
