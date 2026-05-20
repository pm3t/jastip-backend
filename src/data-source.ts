import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { User } from './entities/user.entity';
import { Customer } from './entities/customer.entity';
import { Trip } from './entities/trip.entity';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order_item.entity';
import { Invoice } from './entities/invoice.entity';
import { ExchangeRate } from './entities/exchange_rate.entity';

config();

const databaseUrl = process.env.DATABASE_URL;

// Strip query params so pg-connection-string doesn't override our explicit SSL config
const typeormUrl = databaseUrl ? databaseUrl.split('?')[0] : undefined;

export const AppDataSource = new DataSource({
  type: 'postgres',
  ...(typeormUrl
    ? { url: typeormUrl }
    : {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        username: process.env.DB_USERNAME || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        database: process.env.DB_DATABASE || 'jastip',
      }),
  ssl: databaseUrl && (databaseUrl.includes('sslmode=require') || databaseUrl.includes('neon.tech'))
    ? { rejectUnauthorized: false }
    : false,
  synchronize: false,
  logging: false,
  entities: [
    User,
    Customer,
    Trip,
    Order,
    OrderItem,
    Invoice,
    ExchangeRate,
  ],
  migrations: ['src/migrations/*.ts'],
});
