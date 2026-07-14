import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Order,
  OrderWithRelations,
  ProductionMilestone,
} from '../../../domain/entities/order.entity';
import { PRODUCTION_STAGE_ORDER } from '../../../domain/enums/production-stage.enum';
import {
  CreateOrderInput,
  IOrderRepository,
  OrderListFilter,
} from '../../../domain/repositories/order.repository';
import { ProductionStage } from '../../../domain/enums/production-stage.enum';
import { OrderOrmEntity } from '../entities/order.orm-entity';
import { ProductionMilestoneOrmEntity } from '../entities/production-milestone.orm-entity';

@Injectable()
export class TypeOrmOrderRepository implements IOrderRepository {
  constructor(
    @InjectRepository(OrderOrmEntity)
    private readonly orderRepo: Repository<OrderOrmEntity>,
    @InjectRepository(ProductionMilestoneOrmEntity)
    private readonly milestoneRepo: Repository<ProductionMilestoneOrmEntity>,
  ) {}

  async create(input: CreateOrderInput): Promise<Order> {
    const entity = this.orderRepo.create({
      poNumber: input.poNumber,
      buyerId: input.buyerId,
      styleNumber: input.styleNumber,
      productDescription: input.productDescription,
      quantity: input.quantity,
      fobPrice: input.fobPrice.toFixed(2),
      orderValue: input.orderValue.toFixed(2),
      factoryId: input.factoryId,
      deliveryDate: input.deliveryDate,
      status: input.status,
      createdById: input.createdById,
    });
    const saved = await this.orderRepo.save(entity);
    return this.toOrder(saved);
  }

  async findById(id: string): Promise<OrderWithRelations | null> {
    const row = await this.orderRepo.findOne({
      where: { id },
      relations: ['buyer', 'factory', 'milestones'],
    });
    return row ? this.toOrderWithRelations(row) : null;
  }

  async findMany(filter: OrderListFilter): Promise<OrderWithRelations[]> {
    const qb = this.orderRepo
      .createQueryBuilder('o')
      .leftJoinAndSelect('o.buyer', 'buyer')
      .leftJoinAndSelect('o.factory', 'factory')
      .leftJoinAndSelect('o.milestones', 'milestones')
      .orderBy('o.createdAt', 'DESC');

    if (filter.buyerId) {
      qb.andWhere('o.buyer_id = :buyerId', { buyerId: filter.buyerId });
    }
    if (filter.factoryId) {
      qb.andWhere('o.factory_id = :factoryId', { factoryId: filter.factoryId });
    }

    const rows = await qb.getMany();
    return rows.map((r) => this.toOrderWithRelations(r));
  }

  async createDefaultMilestones(orderId: string): Promise<ProductionMilestone[]> {
    const entities = PRODUCTION_STAGE_ORDER.map((stage) =>
      this.milestoneRepo.create({
        orderId,
        stage,
        completionPercent: 0,
        completed: false,
      }),
    );
    const saved = await this.milestoneRepo.save(entities);
    return saved.map((m) => this.toMilestone(m));
  }

  async updateMilestone(
    orderId: string,
    stage: ProductionStage,
    data: {
      completionPercent: number;
      completed: boolean;
      completedAt: Date | null;
      updatedById: string;
    },
  ): Promise<ProductionMilestone> {
    const milestone = await this.milestoneRepo.findOne({ where: { orderId, stage } });
    if (!milestone) {
      throw new Error(`Milestone ${stage} not found for order ${orderId}`);
    }
    milestone.completionPercent = data.completionPercent;
    milestone.completed = data.completed;
    milestone.completedAt = data.completedAt;
    milestone.updatedById = data.updatedById;
    const saved = await this.milestoneRepo.save(milestone);
    return this.toMilestone(saved);
  }

  async getMilestones(orderId: string): Promise<ProductionMilestone[]> {
    const rows = await this.milestoneRepo.find({
      where: { orderId },
      order: { createdAt: 'ASC' },
    });
    return rows.map((m) => this.toMilestone(m));
  }

  private toOrder(row: OrderOrmEntity): Order {
    return {
      id: row.id,
      poNumber: row.poNumber,
      buyerId: row.buyerId,
      styleNumber: row.styleNumber,
      productDescription: row.productDescription,
      quantity: row.quantity,
      fobPrice: row.fobPrice,
      orderValue: row.orderValue,
      factoryId: row.factoryId,
      deliveryDate: row.deliveryDate,
      status: row.status,
      createdById: row.createdById,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  private toOrderWithRelations(row: OrderOrmEntity): OrderWithRelations {
    return {
      ...this.toOrder(row),
      buyer: row.buyer
        ? { id: row.buyer.id, name: row.buyer.name, code: row.buyer.code }
        : undefined,
      factory: row.factory
        ? { id: row.factory.id, name: row.factory.name, code: row.factory.code }
        : undefined,
      milestones: row.milestones?.map((m) => this.toMilestone(m)),
    };
  }

  private toMilestone(row: ProductionMilestoneOrmEntity): ProductionMilestone {
    return {
      id: row.id,
      orderId: row.orderId,
      stage: row.stage,
      completionPercent: row.completionPercent,
      completed: row.completed,
      completedAt: row.completedAt,
      updatedById: row.updatedById,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }
}
