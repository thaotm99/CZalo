import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageStatusDto } from './dto/update-message-status.dto';
import { ListMessagesDto } from './dto/list-messages.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../../../system-db/entities/user.entity';

@ApiTags('Messages')
@ApiBearerAuth('JWT')
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get()
  @ApiOperation({ summary: 'List messages with pagination and filters' })
  getAll(@CurrentUser() user: User, @Query() query: ListMessagesDto) {
    return this.messagesService.findAll(user.id, query);
  }

  @Post()
  @ApiOperation({ summary: 'Create message — called by Android NLS bridge' })
  create(@CurrentUser() user: User, @Body() dto: CreateMessageDto) {
    return this.messagesService.create(user.id, dto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update message status (accepted / missed / declined)' })
  updateStatus(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateMessageStatusDto,
  ) {
    return this.messagesService.updateStatus(user.id, id, dto);
  }
}
