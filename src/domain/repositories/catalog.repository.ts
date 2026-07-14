export const MEDIA_REPOSITORY = Symbol('MEDIA_REPOSITORY');
export const DOCUMENT_REPOSITORY = Symbol('DOCUMENT_REPOSITORY');
export const MESSAGE_REPOSITORY = Symbol('MESSAGE_REPOSITORY');
export const NOTIFICATION_REPOSITORY = Symbol('NOTIFICATION_REPOSITORY');
export const BUYER_REPOSITORY = Symbol('BUYER_REPOSITORY');
export const FACTORY_REPOSITORY = Symbol('FACTORY_REPOSITORY');

import { MediaCategory } from '../enums/media-category.enum';
import { DocumentType } from '../enums/document-type.enum';
import { NotificationType } from '../enums/notification-type.enum';

export interface MediaAsset {
  id: string;
  orderId: string;
  category: MediaCategory;
  fileName: string;
  filePath: string;
  mimeType: string;
  uploadedById: string;
  createdAt: Date;
}

export interface DocumentAsset {
  id: string;
  orderId: string;
  type: DocumentType;
  fileName: string;
  filePath: string;
  mimeType: string;
  uploadedById: string;
  createdAt: Date;
}

export interface Message {
  id: string;
  orderId: string;
  senderId: string;
  content: string;
  attachments: Array<{ fileName: string; filePath: string; mimeType: string }>;
  createdAt: Date;
  sender?: { id: string; name: string; role: string };
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  isRead: boolean;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
}

export interface IMediaRepository {
  create(data: Omit<MediaAsset, 'id' | 'createdAt'>): Promise<MediaAsset>;
  findByOrderId(orderId: string): Promise<MediaAsset[]>;
}

export interface IDocumentRepository {
  create(data: Omit<DocumentAsset, 'id' | 'createdAt'>): Promise<DocumentAsset>;
  findByOrderId(orderId: string): Promise<DocumentAsset[]>;
  findById(id: string): Promise<DocumentAsset | null>;
}

export interface IMessageRepository {
  create(data: {
    orderId: string;
    senderId: string;
    content: string;
    attachments: Message['attachments'];
  }): Promise<Message>;
  findByOrderId(orderId: string): Promise<Message[]>;
}

export interface INotificationRepository {
  create(data: {
    userId: string;
    type: NotificationType;
    title: string;
    body: string;
    metadata?: Record<string, unknown> | null;
  }): Promise<Notification>;
  findByUserId(userId: string): Promise<Notification[]>;
  markAsRead(id: string, userId: string): Promise<void>;
  markAllAsRead(userId: string): Promise<void>;
}

export interface Buyer {
  id: string;
  name: string;
  code: string;
  contactEmail: string | null;
}

export interface Factory {
  id: string;
  name: string;
  code: string;
}

export interface IBuyerRepository {
  findAll(): Promise<Buyer[]>;
  findById(id: string): Promise<Buyer | null>;
  create(data: { name: string; code: string; contactEmail?: string }): Promise<Buyer>;
}

export interface IFactoryRepository {
  findAll(): Promise<Factory[]>;
  findById(id: string): Promise<Factory | null>;
  create(data: { name: string; code: string }): Promise<Factory>;
}
