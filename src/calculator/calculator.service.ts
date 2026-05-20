import { Injectable } from '@nestjs/common';
import { RatesService } from '../rates/rates.service';
import { EstimateCalcDto } from './dto/estimate-calc.dto';

@Injectable()
export class CalculatorService {
  constructor(private readonly ratesService: RatesService) {}

  async estimate(dto: EstimateCalcDto) {
    const { priceOriginal, currency, qty, feePct = 0, shippingIdr = 0 } = dto;

    let rate = 1.0;
    if (currency.toUpperCase() !== 'IDR') {
      const rateObj = await this.ratesService.findLatestForCurrency(currency);
      rate = parseFloat(rateObj.rateToIdr.toString());
    }

    const priceIdr = priceOriginal * rate;
    const subtotal = priceIdr * qty;
    const fee = subtotal * (feePct / 100);
    const total = subtotal + fee + shippingIdr;

    return {
      price_idr: priceIdr,
      subtotal,
      fee,
      shipping: shippingIdr,
      total,
    };
  }
}
