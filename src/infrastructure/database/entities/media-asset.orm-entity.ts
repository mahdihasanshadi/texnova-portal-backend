import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { MediaCategory } from '../../../domain/enums/media-category.enum';
import { OrderOrmEntity } from './order.orm-entity';
import { UserOrmEntity } from './user.orm-entity';

@Entity('media_assets')
export class MediaAssetOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'order_id', type: 'uuid' })
  orderId: string;

  @ManyToOne(() => OrderOrmEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: OrderOrmEntity;

  @Column({ type: 'enum', enum: MediaCategory })
  category: MediaCategory;

  @Column({ name: 'file_name' })
  fileName: string;

  @Column({ name: 'file_path' })
  filePath: string;

  @Column({ name: 'mime_type' })
  mimeType: string;

  @Column({ name: 'uploaded_by_id', type: 'uuid' })
  uploadedById: string;

  @ManyToOne(() => UserOrmEntity)
  @JoinColumn({ name: 'uploaded_by_id' })
  uploadedBy: UserOrmEntity;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
