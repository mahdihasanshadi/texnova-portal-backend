import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { OrderStatus } from '../../../domain/enums/order-status.enum';
import { BuyerOrmEntity } from './buyer.orm-entity';
import { FactoryOrmEntity } from './factory.orm-entity';
import { UserOrmEntity } from './user.orm-entity';
import { ProductionMilestoneOrmEntity } from './production-milestone.orm-entity';

@Entity('orders')
export class OrderOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'po_number', unique: true })
  poNumber: string;

  @Column({ name: 'buyer_id', type: 'uuid' })
  buyerId: string;

  @ManyToOne(() => BuyerOrmEntity)
  @JoinColumn({ name: 'buyer_id' })
  buyer: BuyerOrmEntity;

  @Column({ name: 'style_number' })
  styleNumber: string;

  @Column({ name: 'product_description' })
  productDescription: string;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ name: 'fob_price', type: 'decimal', precision: 12, scale: 2 })
  fobPrice: string;

  @Column({ name: 'order_value', type: 'decimal', precision: 14, scale: 2 })
  orderValue: string;

  @Column({ name: 'factory_id', type: 'uuid' })
  factoryId: string;

  @ManyToOne(() => FactoryOrmEntity)
  @JoinColumn({ name: 'factory_id' })
  factory: FactoryOrmEntity;

  @Column({ name: 'delivery_date', type: 'date' })
  deliveryDate: string;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.CONFIRMED })
  status: OrderStatus;

  @Column({ name: 'created_by_id', type: 'uuid' })
  createdById: string;

  @ManyToOne(() => UserOrmEntity)
  @JoinColumn({ name: 'created_by_id' })
  createdBy: UserOrmEntity;

  @OneToMany(() => ProductionMilestoneOrmEntity, (m) => m.order)
  milestones: ProductionMilestoneOrmEntity[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
