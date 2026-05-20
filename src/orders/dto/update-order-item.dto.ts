import { IsNumber, IsOptional, IsPositive, IsString, Min } from 'class-validator';

export class UpdateOrderItemDto {
  @IsOptional()
  @IsString()
  itemName?: string;

  @IsOptional()
  @IsString()
  url?: string;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Min(1)
  qty?: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  priceOriginal?: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  priceIdr?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
