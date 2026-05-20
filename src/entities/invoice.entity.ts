import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Order } from './order.entity';

export enum InvoiceStatus {
  UNPAID = 'unpaid',
  PAID = 'paid',
}

@Entity('invoices')
export class Invoice {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'order_id' })
  orderId: number;

  @Column({ type: 'varchar', length: 50, name: 'invoice_no', unique: true })
  invoiceNo: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, name: 'amount_idr' })
  amountIdr: number;

  @Column({ type: 'timestamptz', name: 'paid_at', nullable: true })
  paidAt: Date;

  @Column({ type: 'varchar', length: 50, name: 'payment_method', nullable: true })
  paymentMethod: string;

  @Column({
    type: 'enum',
    enum: InvoiceStatus,
    default: InvoiceStatus.UNPAID,
  })
  status: InvoiceStatus;

  @OneToOne(() => Order, (order) => order.invoice, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: Order;
}
