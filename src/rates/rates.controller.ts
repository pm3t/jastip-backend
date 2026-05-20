import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { RatesService } from './rates.service';
import { CreateRateDto } from './dto/create-rate.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../entities/user.entity';

@Controller('rates')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RatesController {
  constructor(private readonly ratesService: RatesService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() createRateDto: CreateRateDto) {
    return this.ratesService.createRate(createRateDto);
  }

  @Get()
  findAllLatest() {
    return this.ratesService.findAllLatest();
  }

  @Get(':currency')
  findLatestForCurrency(@Param('currency') currency: string) {
    return this.ratesService.findLatestForCurrency(currency);
  }
}
