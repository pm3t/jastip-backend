import { AppDataSource } from './data-source';
import { User, UserRole } from './entities/user.entity';
import { Customer } from './entities/customer.entity';
import { Trip } from './entities/trip.entity';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order_item.entity';
import { Invoice, InvoiceStatus } from './entities/invoice.entity';
import * as bcrypt from 'bcrypt';

async function seed() {
  if (process.env.DATABASE_URL) {
    const { URL } = require('url');
    const dns = require('dns').promises;
    const parsed = new URL(process.env.DATABASE_URL);
    const { address } = await dns.lookup(parsed.hostname, { family: 4 });
    
    // Override options to bypass Node.js IPv6 timeout bug
    Object.assign(AppDataSource.options, {
      url: undefined, 
      host: address,
      port: parseInt(parsed.port || '5432', 10),
      username: parsed.username,
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.slice(1),
      ssl: (process.env.DATABASE_URL.includes('sslmode=require') || process.env.DATABASE_URL.includes('neon.tech'))
        ? { rejectUnauthorized: false, servername: parsed.hostname }
        : false,
    });
  }

  await AppDataSource.initialize();
  console.log('Database connected for seeding...');

  try {
    const userRepository = AppDataSource.getRepository(User);
    const customerRepository = AppDataSource.getRepository(Customer);
    const tripRepository = AppDataSource.getRepository(Trip);
    const orderRepository = AppDataSource.getRepository(Order);

    // Clear existing data and reset auto-incrementing IDs
    await AppDataSource.query('TRUNCATE TABLE users, customers, trips, orders, order_items, invoices, exchange_rates RESTART IDENTITY CASCADE');

    const hashedPassword = await bcrypt.hash('password123', 10);

    // 1. Create Admin
    const admin = new User();
    admin.name = 'Admin JasTip';
    admin.email = 'admin@jastip.com';
    admin.password = hashedPassword;
    admin.role = UserRole.ADMIN;
    await userRepository.save(admin);

    // 2. Create Agent
    const agent = new User();
    agent.name = 'Agent Travel';
    agent.email = 'agent@jastip.com';
    agent.password = hashedPassword;
    agent.role = UserRole.AGENT;
    await userRepository.save(agent);

    // 3. Create Customers (3 users & customers)
    const customers = [];
    for (let i = 1; i <= 3; i++) {
      const user = new User();
      user.name = `Customer ${i}`;
      user.email = `customer${i}@jastip.com`;
      user.password = hashedPassword;
      user.role = UserRole.CUSTOMER;
      user.phone = `08123456789${i}`;
      await userRepository.save(user);

      const customer = new Customer();
      customer.user = user;
      customer.address = `Jalan Customer No. ${i}, Jakarta`;
      customer.instagram = `@customer${i}`;
      await customerRepository.save(customer);
      
      customers.push(customer);
    }

    // 4. Create Trips
    const tripTokyo = new Trip();
    tripTokyo.destinationCountry = 'Japan';
    tripTokyo.destinationCity = 'Tokyo';
    tripTokyo.departDate = '2026-06-01';
    tripTokyo.returnDate = '2026-06-10';
    tripTokyo.agent = agent;
    tripTokyo.status = 'open';
    await tripRepository.save(tripTokyo);

    const tripSeoul = new Trip();
    tripSeoul.destinationCountry = 'South Korea';
    tripSeoul.destinationCity = 'Seoul';
    tripSeoul.departDate = '2026-07-01';
    tripSeoul.returnDate = '2026-07-15';
    tripSeoul.agent = agent;
    tripSeoul.status = 'open';
    await tripRepository.save(tripSeoul);

    // 5. Create Orders (5 orders)
    const orderData = [
      { trip: tripTokyo, customer: customers[0], status: OrderStatus.PENDING },
      { trip: tripTokyo, customer: customers[1], status: OrderStatus.PROCESSING },
      { trip: tripSeoul, customer: customers[2], status: OrderStatus.ARRIVED },
      { trip: tripSeoul, customer: customers[0], status: OrderStatus.DONE },
      { trip: tripTokyo, customer: customers[2], status: OrderStatus.PENDING },
    ];

    for (let i = 0; i < 5; i++) {
      const order = new Order();
      order.trip = orderData[i].trip;
      order.customer = orderData[i].customer;
      order.status = orderData[i].status;
      order.feePct = 10.0;
      order.totalIdr = 0; // Will be calculated

      // Order Items
      const item1 = new OrderItem();
      item1.itemName = `Item A for Order ${i + 1}`;
      item1.qty = 2;
      item1.currency = 'JPY';
      item1.priceOriginal = 1500;
      item1.priceIdr = 150000;

      const item2 = new OrderItem();
      item2.itemName = `Item B for Order ${i + 1}`;
      item2.qty = 1;
      item2.currency = 'JPY';
      item2.priceOriginal = 3000;
      item2.priceIdr = 300000;

      order.items = [item1, item2];
      order.totalIdr = (item1.priceIdr * item1.qty + item2.priceIdr * item2.qty) * 1.1; // + 10% fee

      // Invoice
      const invoice = new Invoice();
      invoice.invoiceNo = `INV-2026-${String(i + 1).padStart(3, '0')}`;
      invoice.amountIdr = order.totalIdr;
      invoice.status = InvoiceStatus.UNPAID;
      
      order.invoice = invoice;
      
      await orderRepository.save(order);
    }

    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Error during seeding:', error);
  } finally {
    await AppDataSource.destroy();
  }
}

seed();
