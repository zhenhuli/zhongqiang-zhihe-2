import { Repository } from 'typeorm';
import { User } from './user.entity';
export declare class UserService {
    private usersRepository;
    constructor(usersRepository: Repository<User>);
    findOneByUsername(username: string): Promise<User | undefined>;
    findOneById(id: number): Promise<User | undefined>;
    create(username: string, password: string): Promise<User>;
    validateUser(username: string, password: string): Promise<User | null>;
}
