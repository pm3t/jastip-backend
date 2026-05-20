import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { User } from './entities/user.entity';
import { Customer } from './entities/customer.entity';
import { Trip } from './entities/trip.entity';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order_item.entity';
import { Invoice } from './entities/invoice.entity';
import { ExchangeRate } from './entities/exchange_rate.entity';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { OrdersModule } from './orders/orders.module';
import { InvoicesModule } from './invoices/invoices.module';
import { RatesModule } from './rates/rates.module';
import { CalculatorModule } from './calculator/calculator.module';
import { TripsModule } from './trips/trips.module';
import { CustomersModule } from './customers/customers.module';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    OrdersModule,
    InvoicesModule,
    RatesModule,
    CalculatorModule,
    TripsModule,
    CustomersModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const databaseUrl = configService.get<string>('DATABASE_URL');
        let dbOptions: any = {
          type: 'postgres',
          host: configService.get<string>('DB_HOST') || 'localhost',
          port: configService.get<number>('DB_PORT') || 5432,
          username: configService.get<string>('DB_USERNAME') || 'postgres',
          password: configService.get<string>('DB_PASSWORD') || 'postgres',
          database: configService.get<string>('DB_DATABASE') || 'jastip',
          ssl: false,
        };

        if (databaseUrl) {
          const { URL } = require('url');
          const dns = require('dns').promises;
          const parsed = new URL(databaseUrl);

          // Resolve IPv4 manually to bypass Node.js connection timeout bug with IPv6
          const { address } = await dns.lookup(parsed.hostname, { family: 4 });

          dbOptions = {
            type: 'postgres',
            host: address,
            port: parseInt(parsed.port || '5432', 10),
            username: parsed.username,
            password: decodeURIComponent(parsed.password),
            database: parsed.pathname.slice(1),
            ssl: (databaseUrl.includes('sslmode=require') || databaseUrl.includes('neon.tech'))
              ? { rejectUnauthorized: false, servername: parsed.hostname }
              : false,
          };
        }

        return {
          ...dbOptions,
          entities: [User, Customer, Trip, Order, OrderItem, Invoice, ExchangeRate],
          synchronize: true, // Turned off since we use migrations
        };
      },
      inject: [ConfigService],
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
