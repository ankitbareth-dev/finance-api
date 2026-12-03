import { Body, Controller, Post, Res } from '@nestjs/common';

import type { Response } from 'express';
import { RegisterDto } from './dto/register.dto.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { UseGuards, Get } from '@nestjs/common';
import { SessionGuard } from './session.guard.js';
import { Req } from '@nestjs/common';
import type { Request } from 'express';
import { SessionService } from './session.service.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessionService: SessionService,
  ) {}

  @Post('register')
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.authService.login(loginDto).then((result) => {
      response.cookie('session_id', result.sessionToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      const { sessionToken, ...responseData } = result;
      return responseData;
    });
  }

  @Get('me')
  @UseGuards(SessionGuard)
  getProfile(@Req() request: Request) {
    return {
      id: request.user?.id,
      name: request.user?.name,
      email: request.user?.email,
    };
  }

  @Post('logout')
  @UseGuards(SessionGuard)
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const sessionToken = request.cookies?.session_id;

    if (sessionToken) {
      await this.sessionService.destroySession(sessionToken);
    }

    response.clearCookie('session_id', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });

    return { message: 'Logged out successfully' };
  }
}
