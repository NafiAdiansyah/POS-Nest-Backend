import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async login(username: string, pass: string) {
    console.log(`--- PROSES LOGIN DIMULAI ---`);
    console.log(`1. Mencari user: ${username} di database...`);

    const user = await this.usersService.findOneByUsername(username);

    if (!user) {
      console.log(`❌ GAGAL: User '${username}' tidak ditemukan di database!`);
      throw new UnauthorizedException('Username atau password salah!');
    }

    console.log(`✅ User ditemukan! ID: ${user.id}`);
    console.log(`2. Mencocokkan password...`);

    const isMatch = await bcrypt.compare(pass, user.passwordHash);

    if (!isMatch) {
      console.log(
        `❌ GAGAL: Password salah! Hash di DB tidak cocok dengan input.`,
      );
      throw new UnauthorizedException('Username atau password salah!');
    }

    console.log(`✅ Password COCOK! Membuat token JWT...`);

    const payload = { sub: user.id, username: user.username, role: user.role };
    return {
      access_token: await this.jwtService.signAsync(payload),
      user: {
        username: user.username,
        role: user.role,
      },
    };
  }
}
