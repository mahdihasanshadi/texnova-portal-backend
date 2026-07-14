import { IsBoolean, IsEnum, IsInt, Max, Min } from 'class-validator';
import { ProductionStage } from '../../domain/enums/production-stage.enum';

export class UpdateMilestoneDto {
  @IsEnum(ProductionStage)
  stage: ProductionStage;

  @IsInt()
  @Min(0)
  @Max(100)
  completionPercent: number;

  @IsBoolean()
  completed: boolean;
}
