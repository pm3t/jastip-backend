import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from '../entities/order.entity';
import { OrderItem } from '../entities/order_item.entity';
import { Customer } from '../entities/customer.entity';
import { Trip } from '../entities/trip.entity';
import { Invoice } from '../entities/invoice.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { CreateOrderItemDto } from './dto/create-order-item.dto';
import { UpdateOrderItemDto } from './dto/update-order-item.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    @InjectRepository(Trip)
    private readonly tripRepository: Repository<Trip>,
    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,
  ) {}

  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    const { customerId, tripId, feePct } = createOrderDto;

    const customer = await this.customerRepository.findOne({ where: { id: customerId } });
    if (!customer) {
      throw new NotFoundException(`Customer with ID ${customerId} not found`);
    }

    const trip = await this.tripRepository.findOne({ where: { id: tripId } });
    if (!trip) {
      throw new NotFoundException(`Trip with ID ${tripId} not found`);
    }

    const order = this.orderRepository.create({
      trip,
      customer,
      feePct,
      status: OrderStatus.PENDING,
      totalIdr: 0,
    });

    return this.orderRepository.save(order);
  }

  async findAll(status?: OrderStatus, tripId?: number, customerId?: number): Promise<Order[]> {
    const queryBuilder = this.orderRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.customer', 'customer')
      .leftJoinAndSelect('customer.user', 'customerUser')
      .leftJoinAndSelect('order.trip', 'trip')
      .leftJoinAndSelect('trip.agent', 'agent');

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (tripId) {
      queryBuilder.andWhere('order.tripId = :tripId', { tripId });
    }

    if (customerId) {
      queryBuilder.andWhere('order.customerId = :customerId', { customerId });
    }

    return queryBuilder.getMany();
  }

  async findOne(id: number): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: {
        items: true,
        customer: { user: true },
        trip: { agent: true },
        invoice: true,
      },
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    return order;
  }

  async updateStatus(id: number, updateOrderStatusDto: UpdateOrderStatusDto): Promise<Order> {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    const { status: newStatus } = updateOrderStatusDto;
    const currentStatus = order.status;

    // Validate status transition
    const validTransitions: Record<OrderStatus, OrderStatus> = {
      [OrderStatus.PENDING]: OrderStatus.PROCESSING,
      [OrderStatus.PROCESSING]: OrderStatus.ARRIVED,
      [OrderStatus.ARRIVED]: OrderStatus.DONE,
      [OrderStatus.DONE]: OrderStatus.DONE, // No further transition from done
    };

    if (currentStatus !== newStatus && validTransitions[currentStatus] !== newStatus) {
      throw new BadRequestException(
        `Invalid status transition from ${currentStatus} to ${newStatus}. Valid transition is to ${validTransitions[currentStatus]}`,
      );
    }

    order.status = newStatus;
    return this.orderRepository.save(order);
  }

  async remove(id: number): Promise<{ message: string }> {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    await this.orderRepository.softDelete(id);
    return { message: `Order with ID ${id} successfully soft deleted` };
  }

  // Order Items logic
  async addItem(orderId: number, createOrderItemDto: CreateOrderItemDto): Promise<OrderItem> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    const item = this.orderItemRepository.create({
      ...createOrderItemDto,
      order,
    });

    const savedItem = await this.orderItemRepository.save(item);
    await this.recalculateTotal(orderId);
    return savedItem;
  }

  async updateItem(orderId: number, itemId: number, updateOrderItemDto: UpdateOrderItemDto): Promise<OrderItem> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    const item = await this.orderItemRepository.findOne({ where: { id: itemId, orderId } });
    if (!item) {
      throw new NotFoundException(`OrderItem with ID ${itemId} belonging to Order ${orderId} not found`);
    }

    Object.assign(item, updateOrderItemDto);
    const savedItem = await this.orderItemRepository.save(item);
    await this.recalculateTotal(orderId);
    return savedItem;
  }

  async removeItem(orderId: number, itemId: number): Promise<{ message: string }> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    const item = await this.orderItemRepository.findOne({ where: { id: itemId, orderId } });
    if (!item) {
      throw new NotFoundException(`OrderItem with ID ${itemId} belonging to Order ${orderId} not found`);
    }

    await this.orderItemRepository.remove(item);
    await this.recalculateTotal(orderId);
    return { message: `OrderItem with ID ${itemId} successfully deleted` };
  }

  // Recalculate order total
  private async recalculateTotal(orderId: number): Promise<void> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: { items: true, invoice: true },
    });
    if (!order) return;

    const itemsTotal = order.items.reduce((sum, item) => {
      const price = parseFloat(item.priceIdr.toString());
      const qty = item.qty;
      return sum + (price * qty);
    }, 0);

    const fee = itemsTotal * (parseFloat(order.feePct.toString()) / 100);
    order.totalIdr = itemsTotal + fee;

    await this.orderRepository.save(order);

    // If an invoice exists, update its amount too
    if (order.invoice) {
      order.invoice.amountIdr = order.totalIdr;
      await this.invoiceRepository.save(order.invoice);
    }
  }
}
