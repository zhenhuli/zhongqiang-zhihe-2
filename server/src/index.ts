import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import surveyRoutes from './routes/surveyRoutes';

// 加载环境变量
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 日志中间件
app.use((req: Request, res: Response, next: NextFunction) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();
});

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/surveys', surveyRoutes);

// 健康检查
app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

// 404 处理
app.use('*', (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'API 端点不存在',
  });
});

// 错误处理中间件
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: '服务器内部错误',
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════╗
║                                                              ║
║   🚀 在线问卷工具后端 API 已启动                            ║
║                                                              ║
║   📍 服务器地址: http://localhost:${PORT}                      ║
║   📋 API 文档:                                               ║
║      - POST   /api/auth/register     - 用户注册             ║
║      - POST   /api/auth/login        - 用户登录             ║
║      - GET    /api/auth/me           - 获取当前用户         ║
║      - POST   /api/surveys           - 创建问卷 (需登录)    ║
║      - GET    /api/surveys/:code     - 获取问卷详情         ║
║      - POST   /api/surveys/:code/submit - 提交问卷         ║
║      - GET    /api/surveys/results/:code - 获取统计结果    ║
║                                                              ║
╚══════════════════════════════════════════════════════════╝
  `);
});

export default app;
