"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const message_entity_1 = require("./message.entity");
let MessageService = class MessageService {
    constructor(messagesRepository) {
        this.messagesRepository = messagesRepository;
    }
    async create(userId, content) {
        const message = this.messagesRepository.create({
            content,
            userId,
        });
        return this.messagesRepository.save(message);
    }
    async findAll(page = 1, limit = 10) {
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
    async findLatest(timestamp) {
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
};
exports.MessageService = MessageService;
exports.MessageService = MessageService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(message_entity_1.Message)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], MessageService);
//# sourceMappingURL=message.service.js.map