import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Trip } from './trip.entity';
import { Customer } from './customer.entity';
import { OrderItem } from './order_item.entity';
import { Invoice } from './invoice.entity';

export enum OrderStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  ARRIVED = 'arrived',
  DONE = 'done',
}

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'trip_id' })
  tripId: number;

  @Column({ name: 'customer_id' })
  customerId: number;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.PENDING,
  })
  status: OrderStatus;

  @Column({ type: 'decimal', precision: 15, scale: 2, name: 'total_idr' })
  totalIdr: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'fee_pct' })
  feePct: number;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @DeleteDateColumn({ type: 'timestamptz', name: 'deleted_at' })
  deletedAt: Date;

  @ManyToOne(() => Trip, (trip) => trip.orders, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'trip_id' })
  trip: Trip;

  @ManyToOne(() => Customer, (customer) => customer.orders, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
  items: OrderItem[];

  @OneToOne(() => Invoice, (invoice) => invoice.order, { cascade: true })
  invoice: Invoice;
}
