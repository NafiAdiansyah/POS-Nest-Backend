/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Sale } from './sale.entity';
import { Item } from '../items/item.entity';

@Injectable()
export class SalesService {
  constructor(
    @InjectRepository(Sale) private salesRepo: Repository<Sale>,
    private dataSource: DataSource, // Untuk database transaction
  ) { }

  async createTransaction(saleData: any, user: any) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let total = 0;

      // Loop setiap barang yang dibeli
      for (const cartItem of saleData.items) {
        // ... di dalam loop for (const cartItem of saleData.items)

        // ... di dalam loop for (const cartItem of saleData.items)

        // 1. Ambil data barang untuk cek harga & nama
        const item = await queryRunner.manager.findOne(Item, {
          where: { id: cartItem.id },
        });

        if (!item) {
          throw new BadRequestException(`Barang ID ${cartItem.id} tidak ada!`);
        }

        // 2. Cek apakah stok cukup
        if (item.stock < cartItem.quantity) {
          throw new BadRequestException(
            `Stok ${item.name} tidak cukup (Sisa: ${item.stock})`,
          );
        }

        // 3. GUNAKAN DECREMENT (Sangat Stabil & Aman)
        await queryRunner.manager.decrement(
          Item,
          { id: item.id },
          'stock',
          cartItem.quantity,
        );

        // 4. Hitung total harga
        total += Number(item.price) * cartItem.quantity;

        // ... lanjut ke proses simpan Sale (Header Transaksi)
      }

      // Simpan Transaksi
      const newSale = queryRunner.manager.create(Sale, {
        items: saleData.items,
        totalPrice: total,
        cashier: { id: user.sub },
      });

      const savedSale = await queryRunner.manager.save(newSale);
      await queryRunner.commitTransaction();
      return savedSale;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll() {
    return this.salesRepo.find({
      relations: ['cashier'],
      order: {
        createdAt: 'DESC'
      }
    })
  }
}
