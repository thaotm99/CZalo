import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { KeywordsService } from './keywords.service';
import { CreateKeywordDto } from './dto/create-keyword.dto';
import { BulkKeywordsDto } from './dto/bulk-keywords.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../../../system-db/entities/user.entity';
import { KeywordType } from '../../../system-db/entities/keyword.entity';

@ApiTags('Keywords')
@ApiBearerAuth('JWT')
@Controller('keywords')
export class KeywordsController {
  constructor(private readonly keywordsService: KeywordsService) {}

  @Get()
  @ApiOperation({ summary: 'List filter or hide keywords (omit type for all)' })
  @ApiQuery({ name: 'type', enum: KeywordType, required: false })
  getAll(@CurrentUser() user: User, @Query('type') type?: KeywordType) {
    return this.keywordsService.findAll(user.id, type);
  }

  @Post()
  @ApiOperation({ summary: 'Add a single keyword' })
  create(@CurrentUser() user: User, @Body() dto: CreateKeywordDto) {
    return this.keywordsService.create(user.id, dto);
  }

  @Put('bulk')
  @ApiOperation({ summary: 'Replace all keywords of a given type atomically' })
  bulkReplace(@CurrentUser() user: User, @Body() dto: BulkKeywordsDto) {
    return this.keywordsService.bulkReplace(user.id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove a keyword by ID' })
  remove(@CurrentUser() user: User, @Param('id') id: string) {
    return this.keywordsService.remove(user.id, id);
  }
}
