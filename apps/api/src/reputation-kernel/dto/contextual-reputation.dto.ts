import { IsString, IsOptional, IsObject, IsIn } from 'class-validator';

export class ContextualReputationQueryDto {
  @IsOptional()
  @IsString()
  contextId?: string;

  @IsOptional()
  @IsString()
  domain?: string;

  @IsOptional()
  @IsString()
  regionType?: string;

  @IsOptional()
  @IsString()
  culturalContextType?: string;
}

export class ContextualReputationParamsDto {
  @IsString()
  @IsIn(['admin', 'group'])
  entityType!: 'admin' | 'group';

  @IsString()
  entityId!: string;
}

export class CalculateDimensionDto {
  @IsString()
  @IsIn(['admin', 'group', 'user', 'content'])
  entityType!: 'admin' | 'group' | 'user' | 'content';

  @IsString()
  entityId!: string;

  @IsString()
  dimensionCode!: string;

  @IsObject()
  metrics!: Record<string, any>;
}
