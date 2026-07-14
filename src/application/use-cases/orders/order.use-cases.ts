import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { UserRole } from '../../../domain/enums/user-role.enum';
import { OrderStatus } from '../../../domain/enums/order-status.enum';
import { ProductionStage } from '../../../domain/enums/production-stage.enum';
import {
  ORDER_REPOSITORY,
  type IOrderRepository,
} from '../../../domain/repositories/order.repository';
import {
  BUYER_REPOSITORY,
  FACTORY_REPOSITORY,
  NOTIFICATION_REPOSITORY,
  type IBuyerRepository,
  type IFactoryRepository,
  type INotificationRepository,
} from '../../../domain/repositories/catalog.repository';
import {
  USER_REPOSITORY,
  type IUserRepository,
} from '../../../domain/repositories/user.repository';
import { NotificationType } from '../../../domain/enums/notification-type.enum';
import { CreateOrderDto } from '../../dtos/order.dto';
import { UpdateMilestoneDto } from '../../dtos/production.dto';
import type { AuthUser } from '../../../shared/constants/auth-user';

@Injectable()
export class OrderUseCases {
  constructor(
    @Inject(ORDER_REPOSITORY) private readonly orders: IOrderRepository,
    @Inject(BUYER_REPOSITORY) private readonly buyers: IBuyerRepository,
    @Inject(FACTORY_REPOSITORY) private readonly factories: IFactoryRepository,
    @Inject(USER_REPOSITORY) private readonly users: IUserRepository,
    @Inject(NOTIFICATION_REPOSITORY)
    private readonly notifications: INotificationRepository,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  async list(actor: AuthUser) {
    const filter =
      actor.role === UserRole.CLIENT
        ? { buyerId: actor.buyerId ?? undefined }
        : actor.role === UserRole.FACTORY_REP
          ? { factoryId: actor.factoryId ?? undefined }
          : {};

    const cacheKey = `orders:${actor.role}:${actor.buyerId ?? ''}:${actor.factoryId ?? ''}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const result = await this.orders.findMany(filter);
    await this.cache.set(cacheKey, result, 60_000);
    return result;
  }

  async getById(id: string, actor: AuthUser) {
    const order = await this.orders.findById(id);
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    this.assertCanAccessOrder(order, actor);
    return order;
  }

  async create(dto: CreateOrderDto, actor: AuthUser) {
    this.assertCanManageOrders(actor);

    const buyer = await this.buyers.findById(dto.buyerId);
    if (!buyer) {
      throw new NotFoundException('Buyer not found');
    }
    const factory = await this.factories.findById(dto.factoryId);
    if (!factory) {
      throw new NotFoundException('Factory not found');
    }

    const orderValue = dto.quantity * dto.fobPrice;
    const order = await this.orders.create({
      ...dto,
      orderValue,
      status: OrderStatus.CONFIRMED,
      createdById: actor.id,
    });

    await this.orders.createDefaultMilestones(order.id);
    await this.cache.clear();

    const clients = await this.users.findClientUsersByBuyerId(dto.buyerId);
    await Promise.all(
      clients.map((client) =>
        this.notifications.create({
          userId: client.id,
          type: NotificationType.PRODUCTION_UPDATE,
          title: 'New order available',
          body: `Order ${order.poNumber} has been created.`,
          metadata: { orderId: order.id },
        }),
      ),
    );

    return this.orders.findById(order.id);
  }

  async updateMilestone(orderId: string, dto: UpdateMilestoneDto, actor: AuthUser) {
    if (
      ![
        UserRole.ADMIN,
        UserRole.MERCHANDISER,
        UserRole.FACTORY_REP,
      ].includes(actor.role)
    ) {
      throw new ForbiddenException();
    }

    const order = await this.getById(orderId, actor);
    const milestone = await this.orders.updateMilestone(orderId, dto.stage, {
      completionPercent: dto.completionPercent,
      completed: dto.completed,
      completedAt: dto.completed ? new Date() : null,
      updatedById: actor.id,
    });

    await this.cache.clear();

    const clients = await this.users.findClientUsersByBuyerId(order.buyerId);
    const type =
      dto.stage === ProductionStage.SHIPMENT && dto.completed
        ? NotificationType.SHIPMENT_BOOKED
        : NotificationType.PRODUCTION_UPDATE;

    await Promise.all(
      clients.map((client) =>
        this.notifications.create({
          userId: client.id,
          type,
          title: 'Production update',
          body: `${order.poNumber}: ${dto.stage} is now ${dto.completionPercent}%`,
          metadata: { orderId, stage: dto.stage },
        }),
      ),
    );

    return milestone;
  }

  assertCanAccessOrder(
    order: { buyerId: string; factoryId: string },
    actor: AuthUser,
  ) {
    if (actor.role === UserRole.CLIENT && order.buyerId !== actor.buyerId) {
      throw new ForbiddenException('You can only access your own orders');
    }
    if (
      actor.role === UserRole.FACTORY_REP &&
      order.factoryId !== actor.factoryId
    ) {
      throw new ForbiddenException();
    }
  }

  private assertCanManageOrders(actor: AuthUser) {
    if (![UserRole.ADMIN, UserRole.MERCHANDISER].includes(actor.role)) {
      throw new ForbiddenException();
    }
  }
}
