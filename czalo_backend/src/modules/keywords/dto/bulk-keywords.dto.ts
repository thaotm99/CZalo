import { ArrayNotEmpty, IsArray, IsEnum, IsString, MaxLength } from 'class-validator';
import { KeywordType } from '../../../../system-db/entities/keyword.entity';

export class BulkKeywordsDto {
  @IsEnum(KeywordType)
  type: KeywordType;

  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  @MaxLength(100, { each: true })
  keywords: string[];
}
