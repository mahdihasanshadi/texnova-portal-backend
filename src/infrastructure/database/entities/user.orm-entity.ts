import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserRole } from '../../../domain/enums/user-role.enum';
import { BuyerOrmEntity } from './buyer.orm-entity';
import { FactoryOrmEntity } from './factory.orm-entity';

@Entity('users')
export class UserOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column({ name: 'password_hash' })
  passwordHash: string;

  @Column()
  name: string;

  @Column({ type: 'enum', enum: UserRole })
  role: UserRole;

  @Column({ name: 'buyer_id', type: 'uuid', nullable: true })
  buyerId: string | null;

  @ManyToOne(() => BuyerOrmEntity, { nullable: true })
  @JoinColumn({ name: 'buyer_id' })
  buyer: BuyerOrmEntity | null;

  @Column({ name: 'factory_id', type: 'uuid', nullable: true })
  factoryId: string | null;

  @ManyToOne(() => FactoryOrmEntity, { nullable: true })
  @JoinColumn({ name: 'factory_id' })
  factory: FactoryOrmEntity | null;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
