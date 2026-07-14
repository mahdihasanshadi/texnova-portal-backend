import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Buyer,
  DocumentAsset,
  Factory,
  IBuyerRepository,
  IDocumentRepository,
  IFactoryRepository,
  IMediaRepository,
  IMessageRepository,
  INotificationRepository,
  MediaAsset,
  Message,
  Notification,
} from '../../../domain/repositories/catalog.repository';
import { NotificationType } from '../../../domain/enums/notification-type.enum';
import { BuyerOrmEntity } from '../entities/buyer.orm-entity';
import { DocumentOrmEntity } from '../entities/document.orm-entity';
import { FactoryOrmEntity } from '../entities/factory.orm-entity';
import { MediaAssetOrmEntity } from '../entities/media-asset.orm-entity';
import { MessageOrmEntity } from '../entities/message.orm-entity';
import { NotificationOrmEntity } from '../entities/notification.orm-entity';

@Injectable()
export class TypeOrmBuyerRepository implements IBuyerRepository {
  constructor(
    @InjectRepository(BuyerOrmEntity)
    private readonly repo: Repository<BuyerOrmEntity>,
  ) {}

  async findAll(): Promise<Buyer[]> {
    const rows = await this.repo.find({ order: { name: 'ASC' } });
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      code: r.code,
      contactEmail: r.contactEmail,
    }));
  }

  async findById(id: string): Promise<Buyer | null> {
    const r = await this.repo.findOne({ where: { id } });
    return r
      ? { id: r.id, name: r.name, code: r.code, contactEmail: r.contactEmail }
      : null;
  }

  async create(data: {
    name: string;
    code: string;
    contactEmail?: string;
  }): Promise<Buyer> {
    const saved = await this.repo.save(
      this.repo.create({
        name: data.name,
        code: data.code,
        contactEmail: data.contactEmail ?? null,
      }),
    );
    return {
      id: saved.id,
      name: saved.name,
      code: saved.code,
      contactEmail: saved.contactEmail,
    };
  }
}

@Injectable()
export class TypeOrmFactoryRepository implements IFactoryRepository {
  constructor(
    @InjectRepository(FactoryOrmEntity)
    private readonly repo: Repository<FactoryOrmEntity>,
  ) {}

  async findAll(): Promise<Factory[]> {
    const rows = await this.repo.find({ order: { name: 'ASC' } });
    return rows.map((r) => ({ id: r.id, name: r.name, code: r.code }));
  }

  async findById(id: string): Promise<Factory | null> {
    const r = await this.repo.findOne({ where: { id } });
    return r ? { id: r.id, name: r.name, code: r.code } : null;
  }

  async create(data: { name: string; code: string }): Promise<Factory> {
    const saved = await this.repo.save(this.repo.create(data));
    return { id: saved.id, name: saved.name, code: saved.code };
  }
}

@Injectable()
export class TypeOrmMediaRepository implements IMediaRepository {
  constructor(
    @InjectRepository(MediaAssetOrmEntity)
    private readonly repo: Repository<MediaAssetOrmEntity>,
  ) {}

  async create(data: Omit<MediaAsset, 'id' | 'createdAt'>): Promise<MediaAsset> {
    const saved = await this.repo.save(this.repo.create(data));
    return {
      id: saved.id,
      orderId: saved.orderId,
      category: saved.category,
      fileName: saved.fileName,
      filePath: saved.filePath,
      mimeType: saved.mimeType,
      uploadedById: saved.uploadedById,
      createdAt: saved.createdAt,
    };
  }

  async findByOrderId(orderId: string): Promise<MediaAsset[]> {
    const rows = await this.repo.find({
      where: { orderId },
      order: { createdAt: 'DESC' },
    });
    return rows.map((s) => ({
      id: s.id,
      orderId: s.orderId,
      category: s.category,
      fileName: s.fileName,
      filePath: s.filePath,
      mimeType: s.mimeType,
      uploadedById: s.uploadedById,
      createdAt: s.createdAt,
    }));
  }
}

@Injectable()
export class TypeOrmDocumentRepository implements IDocumentRepository {
  constructor(
    @InjectRepository(DocumentOrmEntity)
    private readonly repo: Repository<DocumentOrmEntity>,
  ) {}

  async create(
    data: Omit<DocumentAsset, 'id' | 'createdAt'>,
  ): Promise<DocumentAsset> {
    const saved = await this.repo.save(this.repo.create(data));
    return {
      id: saved.id,
      orderId: saved.orderId,
      type: saved.type,
      fileName: saved.fileName,
      filePath: saved.filePath,
      mimeType: saved.mimeType,
      uploadedById: saved.uploadedById,
      createdAt: saved.createdAt,
    };
  }

  async findByOrderId(orderId: string): Promise<DocumentAsset[]> {
    const rows = await this.repo.find({
      where: { orderId },
      order: { createdAt: 'DESC' },
    });
    return rows.map((s) => ({
      id: s.id,
      orderId: s.orderId,
      type: s.type,
      fileName: s.fileName,
      filePath: s.filePath,
      mimeType: s.mimeType,
      uploadedById: s.uploadedById,
      createdAt: s.createdAt,
    }));
  }

  async findById(id: string): Promise<DocumentAsset | null> {
    const s = await this.repo.findOne({ where: { id } });
    return s
      ? {
          id: s.id,
          orderId: s.orderId,
          type: s.type,
          fileName: s.fileName,
          filePath: s.filePath,
          mimeType: s.mimeType,
          uploadedById: s.uploadedById,
          createdAt: s.createdAt,
        }
      : null;
  }
}

@Injectable()
export class TypeOrmMessageRepository implements IMessageRepository {
  constructor(
    @InjectRepository(MessageOrmEntity)
    private readonly repo: Repository<MessageOrmEntity>,
  ) {}

  async create(data: {
    orderId: string;
    senderId: string;
    content: string;
    attachments: Message['attachments'];
  }): Promise<Message> {
    const saved = await this.repo.save(this.repo.create(data));
    return {
      id: saved.id,
      orderId: saved.orderId,
      senderId: saved.senderId,
      content: saved.content,
      attachments: saved.attachments,
      createdAt: saved.createdAt,
    };
  }

  async findByOrderId(orderId: string): Promise<Message[]> {
    const rows = await this.repo.find({
      where: { orderId },
      relations: ['sender'],
      order: { createdAt: 'ASC' },
    });
    return rows.map((s) => ({
      id: s.id,
      orderId: s.orderId,
      senderId: s.senderId,
      content: s.content,
      attachments: s.attachments,
      createdAt: s.createdAt,
      sender: s.sender
        ? { id: s.sender.id, name: s.sender.name, role: s.sender.role }
        : undefined,
    }));
  }
}

@Injectable()
export class TypeOrmNotificationRepository implements INotificationRepository {
  constructor(
    @InjectRepository(NotificationOrmEntity)
    private readonly repo: Repository<NotificationOrmEntity>,
  ) {}

  async create(data: {
    userId: string;
    type: NotificationType;
    title: string;
    body: string;
    metadata?: Record<string, unknown> | null;
  }): Promise<Notification> {
    const saved = await this.repo.save(
      this.repo.create({
        userId: data.userId,
        type: data.type,
        title: data.title,
        body: data.body,
        metadata: data.metadata ?? null,
      }),
    );
    return {
      id: saved.id,
      userId: saved.userId,
      type: saved.type,
      title: saved.title,
      body: saved.body,
      isRead: saved.isRead,
      metadata: saved.metadata,
      createdAt: saved.createdAt,
    };
  }

  async findByUserId(userId: string): Promise<Notification[]> {
    const rows = await this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 100,
    });
    return rows.map((s) => ({
      id: s.id,
      userId: s.userId,
      type: s.type,
      title: s.title,
      body: s.body,
      isRead: s.isRead,
      metadata: s.metadata,
      createdAt: s.createdAt,
    }));
  }

  async markAsRead(id: string, userId: string): Promise<void> {
    await this.repo.update({ id, userId }, { isRead: true });
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.repo.update({ userId, isRead: false }, { isRead: true });
  }
}
