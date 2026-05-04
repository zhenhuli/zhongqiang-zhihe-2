import { AuthService } from './auth.service';
declare class RegisterDto {
    username: string;
    password: string;
}
declare class LoginDto {
    username: string;
    password: string;
}
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(registerDto: RegisterDto): Promise<{
        user: Partial<import("../user/user.entity").User>;
        accessToken: string;
    }>;
    login(loginDto: LoginDto): Promise<{
        user: Partial<import("../user/user.entity").User>;
        accessToken: string;
    }>;
}
export {};
