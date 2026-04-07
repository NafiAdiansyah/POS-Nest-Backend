import { Module } from '@nestjs/common';
import { SalesService } from './sales.service';
import { SalesController } from './sales.controller';
import { Sale } from './sale.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Item } from '../items/item.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Sale, Item])],
  providers: [SalesService],
  controllers: [SalesController],
})
export class SalesModule {}
