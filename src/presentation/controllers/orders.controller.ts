import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CreateOrderDto } from '../../application/dtos/order.dto';
import { UpdateMilestoneDto } from '../../application/dtos/production.dto';
import { OrderUseCases } from '../../application/use-cases/orders/order.use-cases';
import { CurrentUser } from '../decorators/current-user.decorator';
import { Roles } from '../decorators/roles.decorator';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { UserRole } from '../../domain/enums/user-role.enum';
import type { AuthUser } from '../../shared/constants/auth-user';

@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(private readonly orders: OrderUseCases) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.orders.list(user);
  }

  @Get(':id')
  get(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.orders.getById(id, user);
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.MERCHANDISER)
  create(@Body() dto: CreateOrderDto, @CurrentUser() user: AuthUser) {
    return this.orders.create(dto, user);
  }

  @Patch(':id/milestones')
  @Roles(UserRole.ADMIN, UserRole.MERCHANDISER, UserRole.FACTORY_REP)
  updateMilestone(
    @Param('id') id: string,
    @Body() dto: UpdateMilestoneDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.orders.updateMilestone(id, dto, user);
  }
}
