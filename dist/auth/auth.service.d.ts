import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { User } from '../user/user.entity';
export declare class AuthService {
    private userService;
    private jwtService;
    constructor(userService: UserService, jwtService: JwtService);
    register(username: string, password: string): Promise<{
        user: Partial<User>;
        accessToken: string;
    }>;
    login(username: string, password: string): Promise<{
        user: Partial<User>;
        accessToken: string;
    }>;
}
