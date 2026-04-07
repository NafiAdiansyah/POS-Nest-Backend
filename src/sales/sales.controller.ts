/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Controller, Post, Body, UseGuards, Req, Get } from '@nestjs/common';
import { SalesService } from './sales.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from 'src/auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';

@Controller('sales')
@UseGuards(AuthGuard) // Hanya yang punya Token JWT yang bisa belanja
export class SalesController {
  constructor(private readonly salesService: SalesService) { }

  @Post()
  async create(@Body() saleData: any, @Req() req: any) {
    // req.user didapat dari AuthGuard (hasil decode token)
    return this.salesService.createTransaction(saleData, req.user);
  }

  @Get()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('superadmin', 'kasir')
  async findAll() {
    return this.salesService.findAll();
  }
}
