import { IsNotEmpty, IsNumber, IsPositive, IsString } from 'class-validator';

export class CreateRateDto {
  @IsNotEmpty()
  @IsString()
  currencyCode: string;

  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  rateToIdr: number;
}
