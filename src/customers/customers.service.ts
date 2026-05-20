import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from '../entities/customer.entity';
import { User, UserRole } from '../entities/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findAll(): Promise<Customer[]> {
    return this.customerRepository.find({
      relations: { user: true, orders: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Customer> {
    const customer = await this.customerRepository.findOne({
      where: { id },
      relations: {
        user: true,
        orders: { trip: true },
      },
    });

    if (!customer) {
      throw new NotFoundException('Pelanggan tidak ditemukan');
    }

    return customer;
  }

  async create(data: {
    name: string;
    email: string;
    phone: string;
    address?: string;
    instagram?: string;
    notes?: string;
  }): Promise<Customer> {
    const existingUser = await this.userRepository.findOne({ where: { email: data.email } });
    if (existingUser) {
      throw new ConflictException('Email sudah digunakan');
    }

    // Default password for new customers
    const hashedPassword = await bcrypt.hash('password123', 10);

    const user = this.userRepository.create({
      name: data.name,
      email: data.email,
      phone: data.phone,
      password: hashedPassword,
      role: UserRole.CUSTOMER,
    });

    await this.userRepository.save(user);

    const customer = this.customerRepository.create({
      user,
      address: data.address,
      instagram: data.instagram,
      notes: data.notes,
    });

    return this.customerRepository.save(customer);
  }

  async update(
    id: number,
    data: {
      name?: string;
      email?: string;
      phone?: string;
      address?: string;
      instagram?: string;
      notes?: string;
    },
  ): Promise<Customer> {
    const customer = await this.findOne(id);

    if (data.email && data.email !== customer.user.email) {
      const existingUser = await this.userRepository.findOne({ where: { email: data.email } });
      if (existingUser) {
        throw new ConflictException('Email sudah digunakan');
      }
    }

    // Update User fields
    if (data.name) customer.user.name = data.name;
    if (data.email) customer.user.email = data.email;
    if (data.phone) customer.user.phone = data.phone;
    await this.userRepository.save(customer.user);

    // Update Customer fields
    if (data.address !== undefined) customer.address = data.address;
    if (data.instagram !== undefined) customer.instagram = data.instagram;
    if (data.notes !== undefined) customer.notes = data.notes;
    await this.customerRepository.save(customer);

    return this.findOne(id);
  }
}
