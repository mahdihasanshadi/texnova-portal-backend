import {
  IsDateString,
  IsNumber,
  IsPositive,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';

export class CreateOrderDto {
  @IsString()
  @MinLength(3)
  poNumber: string;

  @IsUUID()
  buyerId: string;

  @IsString()
  styleNumber: string;

  @IsString()
  productDescription: string;

  @IsNumber()
  @IsPositive()
  quantity: number;

  @IsNumber()
  @IsPositive()
  fobPrice: number;

  @IsUUID()
  factoryId: string;

  @IsDateString()
  deliveryDate: string;
}
