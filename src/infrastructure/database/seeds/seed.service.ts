import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { UserRole } from '../../../domain/enums/user-role.enum';
import { OrderStatus } from '../../../domain/enums/order-status.enum';
import {
  PRODUCTION_STAGE_ORDER,
  ProductionStage,
} from '../../../domain/enums/production-stage.enum';
import { BuyerOrmEntity } from '../entities/buyer.orm-entity';
import { FactoryOrmEntity } from '../entities/factory.orm-entity';
import { OrderOrmEntity } from '../entities/order.orm-entity';
import { ProductionMilestoneOrmEntity } from '../entities/production-milestone.orm-entity';
import { UserOrmEntity } from '../entities/user.orm-entity';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(UserOrmEntity)
    private readonly users: Repository<UserOrmEntity>,
    @InjectRepository(BuyerOrmEntity)
    private readonly buyers: Repository<BuyerOrmEntity>,
    @InjectRepository(FactoryOrmEntity)
    private readonly factories: Repository<FactoryOrmEntity>,
    @InjectRepository(OrderOrmEntity)
    private readonly orders: Repository<OrderOrmEntity>,
    @InjectRepository(ProductionMilestoneOrmEntity)
    private readonly milestones: Repository<ProductionMilestoneOrmEntity>,
  ) {}

  async onModuleInit() {
    if (this.config.get('NODE_ENV') === 'production') {
      return;
    }

    try {
      const existing = await this.users.count();
      if (existing > 0) {
        return;
      }
    } catch (error) {
      this.logger.warn(
        `Skipping seed — database not ready: ${(error as Error).message}`,
      );
      return;
    }

    this.logger.log('Seeding demo data for Texnova Portal...');

    const buyer = await this.buyers.save(
      this.buyers.create({
        name: 'XYZ Fashion',
        code: 'XYZ',
        contactEmail: 'buyer@xyzfashion.com',
      }),
    );

    const factory = await this.factories.save(
      this.factories.create({
        name: 'ABC Knit Ltd',
        code: 'ABC',
      }),
    );

    const passwordHash = await bcrypt.hash('Password123!', 10);

    const admin = await this.users.save(
      this.users.create({
        email: 'admin@texnova.com',
        passwordHash,
        name: 'Texnova Admin',
        role: UserRole.ADMIN,
      }),
    );

    await this.users.save([
      this.users.create({
        email: 'merchandiser@texnova.com',
        passwordHash,
        name: 'Sara Merchandiser',
        role: UserRole.MERCHANDISER,
      }),
      this.users.create({
        email: 'qa@texnova.com',
        passwordHash,
        name: 'QA Lead',
        role: UserRole.QA,
      }),
      this.users.create({
        email: 'factory@abcknit.com',
        passwordHash,
        name: 'ABC Factory Rep',
        role: UserRole.FACTORY_REP,
        factoryId: factory.id,
      }),
      this.users.create({
        email: 'buyer@xyzfashion.com',
        passwordHash,
        name: 'XYZ Buyer',
        role: UserRole.CLIENT,
        buyerId: buyer.id,
      }),
    ]);

    const order = await this.orders.save(
      this.orders.create({
        poNumber: 'PO-2026-001',
        buyerId: buyer.id,
        styleNumber: 'TS-001',
        productDescription: "Men's Polo Shirt",
        quantity: 50000,
        fobPrice: '4.50',
        orderValue: '225000.00',
        factoryId: factory.id,
        deliveryDate: '2026-09-15',
        status: OrderStatus.IN_PRODUCTION,
        createdById: admin.id,
      }),
    );

    const progress: Partial<
      Record<ProductionStage, { percent: number; completed: boolean }>
    > = {
      [ProductionStage.ORDER_CONFIRMATION]: { percent: 100, completed: true },
      [ProductionStage.FABRIC_BOOKING]: { percent: 100, completed: true },
      [ProductionStage.FABRIC_RECEIVED]: { percent: 100, completed: true },
      [ProductionStage.LAB_DIP_APPROVAL]: { percent: 100, completed: true },
      [ProductionStage.PP_SAMPLE_APPROVAL]: { percent: 100, completed: true },
      [ProductionStage.CUTTING]: { percent: 100, completed: true },
      [ProductionStage.SEWING]: { percent: 60, completed: false },
      [ProductionStage.WASHING]: { percent: 0, completed: false },
      [ProductionStage.FINISHING]: { percent: 0, completed: false },
      [ProductionStage.PACKING]: { percent: 0, completed: false },
      [ProductionStage.SHIPMENT]: { percent: 0, completed: false },
    };

    await this.milestones.save(
      PRODUCTION_STAGE_ORDER.map((stage) =>
        this.milestones.create({
          orderId: order.id,
          stage,
          completionPercent: progress[stage]?.percent ?? 0,
          completed: progress[stage]?.completed ?? false,
          completedAt: progress[stage]?.completed ? new Date() : null,
          updatedById: admin.id,
        }),
      ),
    );

    this.logger.log('Seed complete. Demo password for all users: Password123!');
  }
}
