import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    UsersModule, // Mengambil fungsi dari UsersService
    JwtModule.register({
      global: true,
      secret: 'RAHASIA_SUPER_KUAT_123', // Di *production*, gunakan .env
      signOptions: { expiresIn: '1d' }, // Token hangus dalam 1 hari
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
