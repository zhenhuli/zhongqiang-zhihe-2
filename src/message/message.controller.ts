import { Controller, Get, Post, Body, UseGuards, Request, Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { MessageService } from './message.service';
import { IsNotEmpty, IsString } from 'class-validator';

class CreateMessageDto {
  @IsNotEmpty()
  @IsString()
  content: string;
}

@Controller('messages')
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  @Get()
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ): Promise<any> {
    return this.messageService.findAll(Number(page), Number(limit));
  }

  @Get('latest')
  async findLatest(@Query('timestamp') timestamp: string): Promise<any> {
    const date = timestamp ? new Date(timestamp) : new Date(0);
    return this.messageService.findLatest(date);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  async create(@Body() createMessageDto: CreateMessageDto, @Request() req) {
    return this.messageService.create(req.user.id, createMessageDto.content);
  }
}
