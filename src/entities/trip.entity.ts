import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from './user.entity';
import { Order } from './order.entity';

@Entity('trips')
export class Trip {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, name: 'destination_country' })
  destinationCountry: string;

  @Column({ type: 'varchar', length: 100, name: 'destination_city' })
  destinationCity: string;

  @Column({ type: 'date', name: 'depart_date' })
  departDate: string;

  @Column({ type: 'date', name: 'return_date' })
  returnDate: string;

  @Column({ name: 'agent_id' })
  agentId: number;

  @Column({ type: 'varchar', length: 50 })
  status: string;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.tripsAsAgent, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'agent_id' })
  agent: User;

  @OneToMany(() => Order, (order) => order.trip)
  orders: Order[];
}
