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
export declare class MessageService {
    private messagesRepository;
    constructor(messagesRepository: Repository<Message>);
    create(userId: number, content: string): Promise<Message>;
    findAll(page?: number, limit?: number): Promise<{
        data: MessageWithUser[];
        total: number;
        page: number;
        limit: number;
    }>;
    findLatest(timestamp: Date): Promise<MessageWithUser[]>;
}
export {};
