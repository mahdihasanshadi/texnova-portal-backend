import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserRole } from '../../../domain/enums/user-role.enum';
import { MediaCategory } from '../../../domain/enums/media-category.enum';
import { DocumentType } from '../../../domain/enums/document-type.enum';
import { NotificationType } from '../../../domain/enums/notification-type.enum';
import {
  DOCUMENT_REPOSITORY,
  MEDIA_REPOSITORY,
  MESSAGE_REPOSITORY,
  NOTIFICATION_REPOSITORY,
  type IDocumentRepository,
  type IMediaRepository,
  type IMessageRepository,
  type INotificationRepository,
} from '../../../domain/repositories/catalog.repository';
import {
  USER_REPOSITORY,
  type IUserRepository,
} from '../../../domain/repositories/user.repository';
import { OrderUseCases } from '../orders/order.use-cases';
import { LocalStorageService } from '../../../infrastructure/storage/local-storage.service';
import type { AuthUser } from '../../../shared/constants/auth-user';

@Injectable()
export class ContentUseCases {
  constructor(
    private readonly orderUseCases: OrderUseCases,
    @Inject(MEDIA_REPOSITORY) private readonly media: IMediaRepository,
    @Inject(DOCUMENT_REPOSITORY) private readonly documents: IDocumentRepository,
    @Inject(MESSAGE_REPOSITORY) private readonly messages: IMessageRepository,
    @Inject(NOTIFICATION_REPOSITORY)
    private readonly notifications: INotificationRepository,
    @Inject(USER_REPOSITORY) private readonly users: IUserRepository,
    private readonly storage: LocalStorageService,
  ) {}

  async listMedia(orderId: string, actor: AuthUser) {
    await this.orderUseCases.getById(orderId, actor);
    return this.media.findByOrderId(orderId);
  }

  async uploadMedia(
    orderId: string,
    category: MediaCategory,
    file: Express.Multer.File,
    actor: AuthUser,
  ) {
    this.assertCanUpload(actor);
    const order = await this.orderUseCases.getById(orderId, actor);
    const stored = await this.storage.save(file, 'media');

    const asset = await this.media.create({
      orderId,
      category,
      fileName: file.originalname,
      filePath: stored.relativePath,
      mimeType: file.mimetype,
      uploadedById: actor.id,
    });

    await this.notifyClients(
      order.buyerId,
      NotificationType.MEDIA_UPLOADED,
      'New photos uploaded',
      `New ${category} media added to ${order.poNumber}`,
      { orderId },
    );

    return asset;
  }

  async listDocuments(orderId: string, actor: AuthUser) {
    await this.orderUseCases.getById(orderId, actor);
    return this.documents.findByOrderId(orderId);
  }

  async uploadDocument(
    orderId: string,
    type: DocumentType,
    file: Express.Multer.File,
    actor: AuthUser,
  ) {
    if (
      ![UserRole.ADMIN, UserRole.MERCHANDISER, UserRole.QA].includes(actor.role)
    ) {
      throw new ForbiddenException();
    }
    const order = await this.orderUseCases.getById(orderId, actor);
    const stored = await this.storage.save(file, 'documents');

    const doc = await this.documents.create({
      orderId,
      type,
      fileName: file.originalname,
      filePath: stored.relativePath,
      mimeType: file.mimetype,
      uploadedById: actor.id,
    });

    await this.notifyClients(
      order.buyerId,
      NotificationType.DOCUMENT_AVAILABLE,
      'Document available',
      `${type} is now available for ${order.poNumber}`,
      { orderId, documentId: doc.id },
    );

    return doc;
  }

  async getDocument(id: string, actor: AuthUser) {
    const doc = await this.documents.findById(id);
    if (!doc) {
      throw new NotFoundException('Document not found');
    }
    await this.orderUseCases.getById(doc.orderId, actor);
    return doc;
  }

  async listMessages(orderId: string, actor: AuthUser) {
    await this.orderUseCases.getById(orderId, actor);
    return this.messages.findByOrderId(orderId);
  }

  async sendMessage(
    orderId: string,
    content: string,
    files: Express.Multer.File[],
    actor: AuthUser,
  ) {
    const order = await this.orderUseCases.getById(orderId, actor);
    const attachments = await Promise.all(
      (files ?? []).map(async (file) => {
        const stored = await this.storage.save(file, 'messages');
        return {
          fileName: file.originalname,
          filePath: stored.relativePath,
          mimeType: file.mimetype,
        };
      }),
    );

    const message = await this.messages.create({
      orderId,
      senderId: actor.id,
      content,
      attachments,
    });

    if (actor.role === UserRole.CLIENT) {
      // Merchandisers get notified via all non-client users later; for MVP notify nothing special
    } else {
      await this.notifyClients(
        order.buyerId,
        NotificationType.NEW_MESSAGE,
        'New message',
        `New message on order ${order.poNumber}`,
        { orderId },
      );
    }

    return message;
  }

  async listNotifications(actor: AuthUser) {
    return this.notifications.findByUserId(actor.id);
  }

  async markNotificationRead(id: string, actor: AuthUser) {
    await this.notifications.markAsRead(id, actor.id);
    return { success: true };
  }

  async markAllNotificationsRead(actor: AuthUser) {
    await this.notifications.markAllAsRead(actor.id);
    return { success: true };
  }

  private assertCanUpload(actor: AuthUser) {
    if (
      ![
        UserRole.ADMIN,
        UserRole.MERCHANDISER,
        UserRole.QA,
        UserRole.FACTORY_REP,
      ].includes(actor.role)
    ) {
      throw new ForbiddenException();
    }
  }

  private async notifyClients(
    buyerId: string,
    type: NotificationType,
    title: string,
    body: string,
    metadata: Record<string, unknown>,
  ) {
    const clients = await this.users.findClientUsersByBuyerId(buyerId);
    await Promise.all(
      clients.map((client) =>
        this.notifications.create({
          userId: client.id,
          type,
          title,
          body,
          metadata,
        }),
      ),
    );
  }
}
