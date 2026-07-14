import { OrderStatus } from '../enums/order-status.enum';
import { ProductionStage } from '../enums/production-stage.enum';

export interface Order {
  id: string;
  poNumber: string;
  buyerId: string;
  styleNumber: string;
  productDescription: string;
  quantity: number;
  fobPrice: string;
  orderValue: string;
  factoryId: string;
  deliveryDate: string;
  status: OrderStatus;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderWithRelations extends Order {
  buyer?: { id: string; name: string; code: string };
  factory?: { id: string; name: string; code: string };
  milestones?: ProductionMilestone[];
}

export interface ProductionMilestone {
  id: string;
  orderId: string;
  stage: ProductionStage;
  completionPercent: number;
  completed: boolean;
  completedAt: Date | null;
  updatedById: string | null;
  createdAt: Date;
  updatedAt: Date;
}
