/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    if (!token) throw new UnauthorizedException('Token tidak ditemukan!');

    try {
      // Verifikasi token (pastikan secret-nya sama dengan di auth.module.ts)
      const payload = await this.jwtService.verifyAsync(token, {
        secret: 'RAHASIA_SUPER_KUAT_123',
      });
      // Tempelkan data user dari token ke dalam request
      request['user'] = payload;
    } catch {
      throw new UnauthorizedException('Token tidak valid atau kadaluarsa!');
    }
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
