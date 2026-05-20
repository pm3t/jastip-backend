import { Controller, Get, Post, Put, Body, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('customers')
@UseGuards(JwtAuthGuard)
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  findAll() {
    return this.customersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.customersService.findOne(id);
  }

  @Post()
  create(
    @Body()
    data: {
      name: string;
      email: string;
      phone: string;
      address?: string;
      instagram?: string;
      notes?: string;
    },
  ) {
    return this.customersService.create(data);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    data: {
      name?: string;
      email?: string;
      phone?: string;
      address?: string;
      instagram?: string;
      notes?: string;
    },
  ) {
    return this.customersService.update(id, data);
  }
}
