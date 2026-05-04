import { Message } from '../message/message.entity';
export declare class User {
    id: number;
    username: string;
    password: string;
    createdAt: Date;
    messages: Message[];
}
