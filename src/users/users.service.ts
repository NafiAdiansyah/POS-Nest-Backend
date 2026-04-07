/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Injectable, OnModuleInit, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) { }

  async onModuleInit() {
    const count = await this.userRepository.count();
    if (count === 0) {
      console.log('Database kosong. Membuar user default...');
      const hashedPassword = await bcrypt.hash('password123', 10);

      await this.userRepository.save([
        {
          username: 'superadmin',
          passwordHash: hashedPassword,
          role: 'superadmin',
        },
        { username: 'kasir1', passwordHash: hashedPassword, role: 'admin' },
      ]);
      console.log(
        'Berhasil membuat user: "superadmin" & "kasir1" (Password: password123)',
      );
    }
  }
  async findOneByUsername(username: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { username } });
  }

  async findAll() {
    const users = await this.userRepository.find({
      order: { createdAt: 'DESC' },
    });
    // Hapus passwordHash dari setiap user sebelum dikirim ke frontend
    return users.map(({ passwordHash, ...rest }) => rest);
  }


  async create(username: string, pass: string, role: string) {
    // 1. Hash password baru yang dikirimkan
    const hashedPassword = await bcrypt.hash(pass, 10);

    // 2. Buat objek user baru
    const newUser = this.userRepository.create({
      username: username,
      passwordHash: hashedPassword,
      role: role,
    });

    // 3. Simpan ke database
    const savedUser = await this.userRepository.save(newUser);

    // 4. Hapus passwordHash dari hasil kembalian agar tidak bocor ke frontend
    const { passwordHash, ...result } = savedUser;
    return result;
  }

  async remove(id: string) {
    // 1. Cari dulu usernya apakah ada di database
    const user = await this.userRepository.findOneBy({ id });

    if (!user) {
      throw new NotFoundException('User tidak ditemukan!');
    }

    // 2. Jika ada, hapus berdasarkan ID
    await this.userRepository.delete(id);

    return {
      message: `User dengan username '${user.username}' berhasil dihapus.`,
    };
  }
}
