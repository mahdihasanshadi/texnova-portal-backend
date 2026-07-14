import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { redisStore } from 'cache-manager-redis-yet';
import { AuthUseCases } from './application/use-cases/auth/auth.use-cases';
import { ContentUseCases } from './application/use-cases/media/content.use-cases';
import { OrderUseCases } from './application/use-cases/orders/order.use-cases';
import {
  BUYER_REPOSITORY,
  DOCUMENT_REPOSITORY,
  FACTORY_REPOSITORY,
  MEDIA_REPOSITORY,
  MESSAGE_REPOSITORY,
  NOTIFICATION_REPOSITORY,
} from './domain/repositories/catalog.repository';
import { ORDER_REPOSITORY } from './domain/repositories/order.repository';
import { USER_REPOSITORY } from './domain/repositories/user.repository';
import { JwtStrategy } from './infrastructure/auth/jwt.strategy';
import { BuyerOrmEntity } from './infrastructure/database/entities/buyer.orm-entity';
import { DocumentOrmEntity } from './infrastructure/database/entities/document.orm-entity';
import { FactoryOrmEntity } from './infrastructure/database/entities/factory.orm-entity';
import { MediaAssetOrmEntity } from './infrastructure/database/entities/media-asset.orm-entity';
import { MessageOrmEntity } from './infrastructure/database/entities/message.orm-entity';
import { NotificationOrmEntity } from './infrastructure/database/entities/notification.orm-entity';
import { OrderOrmEntity } from './infrastructure/database/entities/order.orm-entity';
import { ProductionMilestoneOrmEntity } from './infrastructure/database/entities/production-milestone.orm-entity';
import { UserOrmEntity } from './infrastructure/database/entities/user.orm-entity';
import {
  TypeOrmBuyerRepository,
  TypeOrmDocumentRepository,
  TypeOrmFactoryRepository,
  TypeOrmMediaRepository,
  TypeOrmMessageRepository,
  TypeOrmNotificationRepository,
} from './infrastructure/database/repositories/typeorm-catalog.repository';
import { TypeOrmOrderRepository } from './infrastructure/database/repositories/typeorm-order.repository';
import { TypeOrmUserRepository } from './infrastructure/database/repositories/typeorm-user.repository';
import { SeedService } from './infrastructure/database/seeds/seed.service';
import { LocalStorageService } from './infrastructure/storage/local-storage.service';
import { AuthController } from './presentation/controllers/auth.controller';
import { CatalogController } from './presentation/controllers/catalog.controller';
import { ContentController } from './presentation/controllers/content.controller';
import { OrdersController } from './presentation/controllers/orders.controller';

const ormEntities = [
  UserOrmEntity,
  BuyerOrmEntity,
  FactoryOrmEntity,
  OrderOrmEntity,
  ProductionMilestoneOrmEntity,
  MediaAssetOrmEntity,
  DocumentOrmEntity,
  MessageOrmEntity,
  NotificationOrmEntity,
];

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    CacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        const ttl = (config.get<number>('REDIS_TTL', 300) || 300) * 1000;
        const host = config.get<string>('REDIS_HOST', 'localhost');
        const port = Number(config.get('REDIS_PORT') ?? 6379);

        try {
          const store = await redisStore({
            socket: {
              host,
              port,
              connectTimeout: 1500,
              reconnectStrategy: () => false,
            },
            ttl,
          });
          // Verify connectivity; fall back to memory if Redis is down
          const client = store.client;
          if (client && typeof client.ping === 'function') {
            await Promise.race([
              client.ping(),
              new Promise((_, reject) =>
                setTimeout(() => reject(new Error('Redis ping timeout')), 1500),
              ),
            ]);
          }
          return { store, ttl };
        } catch {
          return { ttl };
        }
      },
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        host: config.get<string>('DB_HOST', 'localhost'),
        port: Number(config.get('DB_PORT') ?? 5432),
        username: config.get<string>('DB_USERNAME', 'texnova'),
        password: config.get<string>('DB_PASSWORD', 'texnova_secret'),
        database: config.get<string>('DB_DATABASE', 'texnova_portal'),
        entities: ormEntities,
        synchronize: config.get<string>('NODE_ENV') !== 'production',
        logging: config.get<string>('NODE_ENV') === 'development',
        retryAttempts: 10,
        retryDelay: 3000,
      }),
    }),
    TypeOrmModule.forFeature(ormEntities),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET', 'texnova-dev-jwt-secret'),
        signOptions: {
          expiresIn: config.get('JWT_EXPIRES_IN') ?? '7d',
        },
      }),
    }),
  ],
  controllers: [
    AuthController,
    OrdersController,
    ContentController,
    CatalogController,
  ],
  providers: [
    JwtStrategy,
    LocalStorageService,
    SeedService,
    AuthUseCases,
    OrderUseCases,
    ContentUseCases,
    { provide: USER_REPOSITORY, useClass: TypeOrmUserRepository },
    { provide: ORDER_REPOSITORY, useClass: TypeOrmOrderRepository },
    { provide: BUYER_REPOSITORY, useClass: TypeOrmBuyerRepository },
    { provide: FACTORY_REPOSITORY, useClass: TypeOrmFactoryRepository },
    { provide: MEDIA_REPOSITORY, useClass: TypeOrmMediaRepository },
    { provide: DOCUMENT_REPOSITORY, useClass: TypeOrmDocumentRepository },
    { provide: MESSAGE_REPOSITORY, useClass: TypeOrmMessageRepository },
    {
      provide: NOTIFICATION_REPOSITORY,
      useClass: TypeOrmNotificationRepository,
    },
  ],
})
export class AppModule {}
