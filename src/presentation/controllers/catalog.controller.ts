import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  BUYER_REPOSITORY,
  FACTORY_REPOSITORY,
  type IBuyerRepository,
  type IFactoryRepository,
} from '../../domain/repositories/catalog.repository';
import { Inject } from '@nestjs/common';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@Controller('catalog')
@UseGuards(JwtAuthGuard)
export class CatalogController {
  constructor(
    @Inject(BUYER_REPOSITORY) private readonly buyers: IBuyerRepository,
    @Inject(FACTORY_REPOSITORY) private readonly factories: IFactoryRepository,
  ) {}

  @Get('buyers')
  listBuyers() {
    return this.buyers.findAll();
  }

  @Get('factories')
  listFactories() {
    return this.factories.findAll();
  }
}
