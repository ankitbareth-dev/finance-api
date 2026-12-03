import { Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class SessionService {
  constructor(private readonly prisma: PrismaService) {}

  async validateSession(sessionToken: string) {
    const tokenHash = createHash('sha256').update(sessionToken).digest('hex');

    const session = await this.prisma.session.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!session || session.expiresAt <= new Date()) {
      return null;
    }

    return session.user;
  }

  async destroySession(sessionToken: string) {
    const tokenHash = createHash('sha256').update(sessionToken).digest('hex');

    await this.prisma.session.deleteMany({
      where: { tokenHash },
    });
  }
}
