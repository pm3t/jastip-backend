import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { PayInvoiceDto } from './dto/pay-invoice.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../entities/user.entity';
import { InvoiceStatus } from '../entities/invoice.entity';

@Controller('invoices')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Post()
  generateInvoice(@Body() createInvoiceDto: CreateInvoiceDto) {
    return this.invoicesService.generateInvoice(createInvoiceDto);
  }

  @Get()
  findAll(
    @Query('status') status?: InvoiceStatus,
    @Query('customer_id') customerId?: string,
  ) {
    const customerIdNum = customerId ? parseInt(customerId, 10) : undefined;
    return this.invoicesService.findAll(status, customerIdNum);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.invoicesService.findOne(id);
  }

  @Patch(':id/pay')
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  payInvoice(
    @Param('id', ParseIntPipe) id: number,
    @Body() payInvoiceDto: PayInvoiceDto,
  ) {
    return this.invoicesService.payInvoice(id, payInvoiceDto);
  }
}
