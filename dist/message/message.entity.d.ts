import { User } from '../user/user.entity';
export declare class Message {
    id: number;
    content: string;
    user: User;
    userId: number;
    createdAt: Date;
}
