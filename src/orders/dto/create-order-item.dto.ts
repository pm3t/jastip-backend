import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, IsUrl, Min } from 'class-validator';

export class CreateOrderItemDto {
  @IsNotEmpty()
  @IsString()
  itemName: string;

  @IsOptional()
  @IsString()
  url?: string;

  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  @Min(1)
  qty: number;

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
  priceIdr: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
