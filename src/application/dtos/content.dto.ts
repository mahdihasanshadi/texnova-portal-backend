import { IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { MediaCategory } from '../../domain/enums/media-category.enum';
import { DocumentType } from '../../domain/enums/document-type.enum';

export class UploadMediaMetaDto {
  @IsEnum(MediaCategory)
  category: MediaCategory;
}

export class UploadDocumentMetaDto {
  @IsEnum(DocumentType)
  type: DocumentType;
}

export class SendMessageDto {
  @IsString()
  @MinLength(1)
  content: string;

  @IsOptional()
  @IsString()
  attachmentsJson?: string;
}
