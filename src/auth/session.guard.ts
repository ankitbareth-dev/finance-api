import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { SessionService } from './session.service.js';

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly sessionService: SessionService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    const sessionToken = request.cookies?.session_id;

    if (!sessionToken) {
      throw new UnauthorizedException('Authentication required');
    }

    const user = await this.sessionService.validateSession(sessionToken);

    if (!user) {
      throw new UnauthorizedException('Invalid or expired session');
    }

    request.user = user;

    return true;
  }
}
