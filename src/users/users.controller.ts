/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Controller,
  Post,
  Body,
  UseGuards,
  Delete,
  Param,
  Req,
  BadRequestException,
  Get,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('users')
@UseGuards(AuthGuard, RolesGuard) // Pasang Satpam (Token & Role)
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Post()
  @Roles('superadmin')
  async createUser(@Body() body: any) {
    return this.usersService.create(body.username, body.password, body.role);
  }

  @Delete(':id')
  @Roles('superadmin')
  async deleteUser(
    @Param('id') id: string,
    @Req() req: any, // Ambil keseluruhan request, termasuk data user dari token
  ) {
    // Di file auth.service.ts sebelumnya, kita menyimpan ID user ke dalam variabel 'sub'
    const currentUserId = req.user.sub;

    // Pengecekan Keamanan Ekstra
    if (currentUserId === id) {
      throw new BadRequestException(
        'Aksi ditolak! Anda tidak boleh menghapus akun Anda sendiri.',
      );
    }

    // Jika ID berbeda, lanjutkan proses penghapusan
    return this.usersService.remove(id);
  }

  @Get()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('superadmin')
  async findAll() {
    return this.usersService.findAll(); // Pastikan findAll() sudah ada di UsersService
  }
}
