import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExchangeRate } from '../entities/exchange_rate.entity';
import { CreateRateDto } from './dto/create-rate.dto';

@Injectable()
export class RatesService {
  constructor(
    @InjectRepository(ExchangeRate)
    private readonly exchangeRateRepository: Repository<ExchangeRate>,
  ) {}

  async createRate(createRateDto: CreateRateDto): Promise<ExchangeRate> {
    const rate = this.exchangeRateRepository.create({
      currencyCode: createRateDto.currencyCode.toUpperCase(),
      rateToIdr: createRateDto.rateToIdr,
    });
    return this.exchangeRateRepository.save(rate);
  }

  async findAllLatest(): Promise<ExchangeRate[]> {
    // DISTINCT ON is highly performant in PostgreSQL to select the newest record per currency
    return this.exchangeRateRepository.query(`
      SELECT DISTINCT ON (currency_code) id, currency_code as "currencyCode", rate_to_idr as "rateToIdr", recorded_at as "recordedAt"
      FROM exchange_rates
      ORDER BY currency_code, recorded_at DESC
    `);
  }

  async findLatestForCurrency(currencyCode: string): Promise<ExchangeRate> {
    const rate = await this.exchangeRateRepository.findOne({
      where: { currencyCode: currencyCode.toUpperCase() },
      order: { recordedAt: 'DESC' },
    });

    if (!rate) {
      throw new NotFoundException(`Exchange rate for currency ${currencyCode} not found`);
    }

    return rate;
  }
}
