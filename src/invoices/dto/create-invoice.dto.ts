import { IsNotEmpty, IsNumber, IsPositive } from 'class-validator';

export class CreateInvoiceDto {
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  orderId: number;
}
