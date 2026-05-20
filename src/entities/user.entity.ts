import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToOne,
  OneToMany,
} from 'typeorm';
import { Customer } from './customer.entity';
import { Trip } from './trip.entity';

export enum UserRole {
  ADMIN = 'admin',
  CUSTOMER = 'customer',
  AGENT = 'agent',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  phone: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.CUSTOMER,
  })
  role: UserRole;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @OneToOne(() => Customer, (customer) => customer.user, { cascade: true })
  customer: Customer;

  @OneToMany(() => Trip, (trip) => trip.agent)
  tripsAsAgent: Trip[];
}
