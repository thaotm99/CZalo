import { IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { KeywordType } from '../../../../system-db/entities/keyword.entity';

export class CreateKeywordDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  keyword: string;

  @IsEnum(KeywordType)
  type: KeywordType;
}
