import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Item } from './item.entity';

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Item)
    private itemsRepository: Repository<Item>,
  ) { }

  async findAll(): Promise<Item[]> {
    return this.itemsRepository.find();
  }

  async create(itemData: Partial<Item>): Promise<Item> {
    const item = this.itemsRepository.create(itemData);
    return this.itemsRepository.save(item);
  }

  async updateStock(id: string, newStock: number): Promise<Item> {
    const item = await this.itemsRepository.findOneBy({ id });
    if (!item) {
      throw new NotFoundException(`Item with ID ${id} not found`);
    }
    item.stock = newStock;
    return this.itemsRepository.save(item);
  }

  async update(id: string, updateData: Partial<Item>): Promise<Item> {
    const item = await this.itemsRepository.findOneBy({ id });
    if (!item) {
      throw new NotFoundException(`Item with ID ${id} not found`);
    }

    // Gabungkan data lama + data baru
    const updatedItem = this.itemsRepository.merge(item, updateData);

    // Simpan perubahan
    return this.itemsRepository.save(updatedItem);
  }

  async remove(id: string) {
    const item = await this.itemsRepository.findOneBy({ id });
    if (!item) {
      throw new NotFoundException(`Item with ID ${id} not found`);
    }
    await this.itemsRepository.delete(id);
    return { message: `Item ${item.name} berhasil dihapus` };
  }
}
