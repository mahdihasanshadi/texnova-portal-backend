import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { promises as fs } from 'fs';
import * as path from 'path';
import { randomUUID } from 'crypto';

@Injectable()
export class LocalStorageService {
  private readonly root: string;

  constructor(private readonly config: ConfigService) {
    this.root = path.resolve(this.config.get<string>('UPLOAD_DIR', './uploads'));
  }

  async save(
    file: Express.Multer.File,
    folder: 'media' | 'documents' | 'messages',
  ): Promise<{ relativePath: string; absolutePath: string }> {
    const dir = path.join(this.root, folder);
    await fs.mkdir(dir, { recursive: true });

    const ext = path.extname(file.originalname);
    const fileName = `${randomUUID()}${ext}`;
    const absolutePath = path.join(dir, fileName);
    await fs.writeFile(absolutePath, file.buffer);

    return {
      relativePath: path.join(folder, fileName).replace(/\\/g, '/'),
      absolutePath,
    };
  }

  resolveAbsolute(relativePath: string): string {
    return path.join(this.root, relativePath);
  }
}
