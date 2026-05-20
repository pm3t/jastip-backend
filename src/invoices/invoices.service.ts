import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice, InvoiceStatus } from '../entities/invoice.entity';
import { Order } from '../entities/order.entity';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { PayInvoiceDto } from './dto/pay-invoice.dto';

@Injectable()
export class InvoicesService {
  constructor(
    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
  ) {}

  async generateInvoice(createInvoiceDto: CreateInvoiceDto): Promise<Invoice> {
    const { orderId } = createInvoiceDto;

    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: { invoice: true },
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    if (order.invoice) {
      throw new BadRequestException(`An active invoice already exists for Order ${orderId}`);
    }

    // Generate invoice number: JT-YYYYMM-XXXX
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const prefix = `JT-${year}${month}-`;

    const lastInvoice = await this.invoiceRepository.createQueryBuilder('invoice')
      .where('invoice.invoice_no LIKE :prefix', { prefix: `${prefix}%` })
      .orderBy('invoice.invoice_no', 'DESC')
      .getOne();

    let seq = 1;
    if (lastInvoice) {
      const parts = lastInvoice.invoiceNo.split('-');
      if (parts.length === 3) {
        const lastSeq = parseInt(parts[2], 10);
        if (!isNaN(lastSeq)) {
          seq = lastSeq + 1;
        }
      }
    }

    const seqStr = String(seq).padStart(4, '0');
    const invoiceNo = `${prefix}${seqStr}`;

    const invoice = this.invoiceRepository.create({
      order,
      invoiceNo,
      amountIdr: order.totalIdr,
      status: InvoiceStatus.UNPAID,
    });

    return this.invoiceRepository.save(invoice);
  }

  async findAll(status?: InvoiceStatus, customerId?: number): Promise<Invoice[]> {
    const queryBuilder = this.invoiceRepository.createQueryBuilder('invoice')
      .leftJoinAndSelect('invoice.order', 'order')
      .leftJoinAndSelect('order.customer', 'customer')
      .leftJoinAndSelect('customer.user', 'user');

    if (status) {
      queryBuilder.andWhere('invoice.status = :status', { status });
    }

    if (customerId) {
      queryBuilder.andWhere('customer.id = :customerId', { customerId });
    }

    return queryBuilder.getMany();
  }

  async findOne(id: number): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id },
      relations: {
        order: {
          customer: { user: true },
          trip: { agent: true },
          items: true,
        },
      },
    });

    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }

    return invoice;
  }

  async payInvoice(id: number, payInvoiceDto: PayInvoiceDto): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({ where: { id } });
    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }

    if (invoice.status === InvoiceStatus.PAID) {
      throw new BadRequestException('Invoice is already paid');
    }

    invoice.status = InvoiceStatus.PAID;
    invoice.paidAt = new Date();
    invoice.paymentMethod = payInvoiceDto.paymentMethod;

    return this.invoiceRepository.save(invoice);
  }
}
