export const ORDER_REPOSITORY = Symbol('ORDER_REPOSITORY');

import { Order, OrderWithRelations, ProductionMilestone } from '../entities/order.entity';
import { OrderStatus } from '../enums/order-status.enum';
import { ProductionStage } from '../enums/production-stage.enum';

export interface CreateOrderInput {
  poNumber: string;
  buyerId: string;
  styleNumber: string;
  productDescription: string;
  quantity: number;
  fobPrice: number;
  orderValue: number;
  factoryId: string;
  deliveryDate: string;
  status?: OrderStatus;
  createdById: string;
}

export interface OrderListFilter {
  buyerId?: string;
  factoryId?: string;
}

export interface IOrderRepository {
  create(input: CreateOrderInput): Promise<Order>;
  findById(id: string): Promise<OrderWithRelations | null>;
  findMany(filter: OrderListFilter): Promise<OrderWithRelations[]>;
  createDefaultMilestones(orderId: string): Promise<ProductionMilestone[]>;
  updateMilestone(
    orderId: string,
    stage: ProductionStage,
    data: {
      completionPercent: number;
      completed: boolean;
      completedAt: Date | null;
      updatedById: string;
    },
  ): Promise<ProductionMilestone>;
  getMilestones(orderId: string): Promise<ProductionMilestone[]>;
}
