import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from './message.entity';

interface MessageWithUser {
  id: number;
  content: string;
  userId: number;
  createdAt: Date;
  user: {
    id: number;
    username: string;
  };
}

@Injectable()
export class MessageService {
  constructor(
    @InjectRepository(Message)
    private messagesRepository: Repository<Message>,
  ) {}

  async create(userId: number, content: string): Promise<Message> {
    const message = this.messagesRepository.create({
      content,
      userId,
    });
    return this.messagesRepository.save(message);
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{ data: MessageWithUser[]; total: number; page: number; limit: number }> {
    const [messages, total] = await this.messagesRepository.findAndCount({
      relations: ['user'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    
    return {
      data: messages.map(msg => ({
        id: msg.id,
        content: msg.content,
        userId: msg.userId,
        createdAt: msg.createdAt,
        user: {
          id: msg.user.id,
          username: msg.user.username,
        },
      })),
      total,
      page,
      limit,
    };
  }

  async findLatest(timestamp: Date): Promise<MessageWithUser[]> {
    const messages = await this.messagesRepository
      .createQueryBuilder('message')
      .leftJoinAndSelect('message.user', 'user')
      .where('message.createdAt > :timestamp', { timestamp })
      .orderBy('message.createdAt', 'DESC')
      .getMany();
    
    return messages.map(msg => ({
      id: msg.id,
      content: msg.content,
      userId: msg.userId,
      createdAt: msg.createdAt,
      user: {
        id: msg.user.id,
        username: msg.user.username,
      },
    }));
  }
}
