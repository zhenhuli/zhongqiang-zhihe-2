import { MessageService } from './message.service';
declare class CreateMessageDto {
    content: string;
}
export declare class MessageController {
    private readonly messageService;
    constructor(messageService: MessageService);
    findAll(page?: number, limit?: number): Promise<any>;
    findLatest(timestamp: string): Promise<any>;
    create(createMessageDto: CreateMessageDto, req: any): Promise<import("./message.entity").Message>;
}
export {};
