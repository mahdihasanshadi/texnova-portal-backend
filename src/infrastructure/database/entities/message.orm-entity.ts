import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { OrderOrmEntity } from './order.orm-entity';
import { UserOrmEntity } from './user.orm-entity';

@Entity('messages')
export class MessageOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'order_id', type: 'uuid' })
  orderId: string;

  @ManyToOne(() => OrderOrmEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: OrderOrmEntity;

  @Column({ name: 'sender_id', type: 'uuid' })
  senderId: string;

  @ManyToOne(() => UserOrmEntity)
  @JoinColumn({ name: 'sender_id' })
  sender: UserOrmEntity;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'jsonb', default: [] })
  attachments: Array<{
    fileName: string;
    filePath: string;
    mimeType: string;
  }>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
