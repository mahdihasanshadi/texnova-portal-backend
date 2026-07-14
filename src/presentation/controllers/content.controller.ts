import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Res,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { memoryStorage } from 'multer';
import {
  SendMessageDto,
  UploadDocumentMetaDto,
  UploadMediaMetaDto,
} from '../../application/dtos/content.dto';
import { ContentUseCases } from '../../application/use-cases/media/content.use-cases';
import { LocalStorageService } from '../../infrastructure/storage/local-storage.service';
import { CurrentUser } from '../decorators/current-user.decorator';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import type { AuthUser } from '../../shared/constants/auth-user';

const upload = { storage: memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } };

@Controller()
@UseGuards(JwtAuthGuard)
export class ContentController {
  constructor(
    private readonly content: ContentUseCases,
    private readonly storage: LocalStorageService,
  ) {}

  @Get('orders/:orderId/media')
  listMedia(@Param('orderId') orderId: string, @CurrentUser() user: AuthUser) {
    return this.content.listMedia(orderId, user);
  }

  @Post('orders/:orderId/media')
  @UseInterceptors(FileInterceptor('file', upload))
  uploadMedia(
    @Param('orderId') orderId: string,
    @Body() dto: UploadMediaMetaDto,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthUser,
  ) {
    return this.content.uploadMedia(orderId, dto.category, file, user);
  }

  @Get('orders/:orderId/documents')
  listDocuments(
    @Param('orderId') orderId: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.content.listDocuments(orderId, user);
  }

  @Post('orders/:orderId/documents')
  @UseInterceptors(FileInterceptor('file', upload))
  uploadDocument(
    @Param('orderId') orderId: string,
    @Body() dto: UploadDocumentMetaDto,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthUser,
  ) {
    return this.content.uploadDocument(orderId, dto.type, file, user);
  }

  @Get('documents/:id/download')
  async downloadDocument(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Res() res: Response,
  ) {
    const doc = await this.content.getDocument(id, user);
    return res.download(this.storage.resolveAbsolute(doc.filePath), doc.fileName);
  }

  @Get('orders/:orderId/messages')
  listMessages(
    @Param('orderId') orderId: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.content.listMessages(orderId, user);
  }

  @Post('orders/:orderId/messages')
  @UseInterceptors(FilesInterceptor('files', 10, upload))
  sendMessage(
    @Param('orderId') orderId: string,
    @Body() dto: SendMessageDto,
    @UploadedFiles() files: Express.Multer.File[],
    @CurrentUser() user: AuthUser,
  ) {
    return this.content.sendMessage(orderId, dto.content, files ?? [], user);
  }

  @Get('notifications')
  listNotifications(@CurrentUser() user: AuthUser) {
    return this.content.listNotifications(user);
  }

  @Patch('notifications/read-all')
  markAllRead(@CurrentUser() user: AuthUser) {
    return this.content.markAllNotificationsRead(user);
  }

  @Patch('notifications/:id/read')
  markRead(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.content.markNotificationRead(id, user);
  }
}
