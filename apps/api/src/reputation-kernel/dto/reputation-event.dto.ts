import { IsString, IsEnum, IsObject, IsNotEmpty } from 'class-validator';

export class ReputationEventDto {
  @IsEnum(['admin', 'group'])
  @IsNotEmpty()
  entityType!: 'admin' | 'group';

  @IsString()
  @IsNotEmpty()
  entityId!: string;

  @IsString()
  @IsNotEmpty()
  eventType!: string;

  @IsObject()
  data!: Record<string, any>;
}
