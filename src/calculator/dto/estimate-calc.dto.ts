import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Min } from 'class-validator';

export class EstimateCalcDto {
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  priceOriginal: number;

  @IsNotEmpty()
  @IsString()
  currency: string;

  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  @Min(1)
  qty: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  feePct?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  shippingIdr?: number;
}
