import { IsNotEmpty, IsNumber, IsPositive, Max, Min } from 'class-validator';

export class CreateOrderDto {
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  customerId: number;

  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  tripId: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(100)
  feePct: number;
}
