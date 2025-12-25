import { IsString, IsEnum, IsOptional, IsArray, IsNumber, IsBoolean, MinLength, MaxLength, Min, Max } from 'class-validator';

export class CreateIssueDto {
  @IsString()
  categoryId!: string;

  @IsString()
  @MinLength(5)
  @MaxLength(200)
  title!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  description!: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  voiceTranscript?: string;

  @IsOptional()
  @IsEnum(['low', 'normal', 'high', 'urgent', 'critical'])
  priority?: string;

  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mediaKeys?: string[];

  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean;
}
