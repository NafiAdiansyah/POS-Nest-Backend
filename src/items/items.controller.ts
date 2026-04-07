import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Delete,
  Param,
  UseGuards
} from '@nestjs/common';
import { ItemsService } from './items.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('items')
// Kita bisa memasang Guard di level class jika semua rute butuh login
@UseGuards(AuthGuard)
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) { }

  @Get()
  async findAll() {
    return this.itemsService.findAll();
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('superadmin') // Hanya superadmin
  async create(@Body() createItemDto: any) {
    return this.itemsService.create(createItemDto);
  }

  // --- TAMBAHKAN DUA RUTE INI ---

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('superadmin') // Hanya superadmin
  async update(@Param('id') id: string, @Body() updateItemDto: any) {
    return this.itemsService.update(id, updateItemDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('superadmin') // Hanya superadmin
  async remove(@Param('id') id: string) {
    return this.itemsService.remove(id);
  }
}