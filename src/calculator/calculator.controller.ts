import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { CalculatorService } from './calculator.service';
import { EstimateCalcDto } from './dto/estimate-calc.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('calculator')
@UseGuards(JwtAuthGuard)
export class CalculatorController {
  constructor(private readonly calculatorService: CalculatorService) {}

  @Post('estimate')
  estimate(@Body() estimateCalcDto: EstimateCalcDto) {
    return this.calculatorService.estimate(estimateCalcDto);
  }
}
