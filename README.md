# 在线问卷工具

一个轻量级的在线问卷创建与填写平台，支持创建问卷、生成分享链接、他人填写、查看统计结果等功能。

## 技术栈

- **前端**: Next.js 14 + TypeScript + Tailwind CSS
- **后端**: Node.js + Express + TypeScript
- **数据库**: MySQL

## 功能特性

### 核心流程
1. **用户注册/登录** - 创建问卷需要登录
2. **创建问卷** - 输入标题、描述，添加问题（支持单选、多选、填空）
3. **生成链接** - 生成唯一的填写链接 (`/fill/xxx`) 和结果链接 (`/result/xxx`)
4. **他人填写** - 无登录即可填写问卷
5. **查看统计** - 通过结果链接查看统计分析

### 支持的题型
- **单选题** - 单选按钮
- **多选题** - 复选框，可多选
- **填空题** - 文本框输入

## 项目结构

```
zhongqiang-zhihe-2/
├── client/                          # Next.js 前端项目
│   ├── src/
│   │   ├── app/
│   │   │   ├── globals.css          # 全局样式
│   │   │   ├── layout.tsx           # 布局组件
│   │   │   ├── page.tsx             # 首页
│   │   │   ├── login/
│   │   │   │   └── page.tsx         # 登录/注册页
│   │   │   ├── create/
│   │   │   │   └── page.tsx         # 创建问卷页
│   │   │   ├── fill/
│   │   │   │   └── [code]/
│   │   │   │       └── page.tsx     # 填写问卷页
│   │   │   └── result/
│   │   │       └── [code]/
│   │   │           └── page.tsx     # 查看结果页
│   │   └── lib/
│   │       └── api.ts                # API 工具函数
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   └── .env.local
│
└── server/                          # Node.js + Express 后端项目
    ├── src/
    │   ├── config/
    │   │   ├── database.ts          # 数据库连接
    │   │   └── initDatabase.ts      # 数据库初始化脚本
    │   ├── middleware/
    │   │   └── auth.ts              # JWT 认证中间件
    │   ├── controllers/
    │   │   ├── authController.ts    # 认证控制器
    │   │   └── surveyController.ts  # 问卷控制器
    │   ├── routes/
    │   │   ├── authRoutes.ts        # 认证路由
    │   │   └── surveyRoutes.ts      # 问卷路由
    │   └── index.ts                 # 主入口文件
    ├── package.json
    ├── tsconfig.json
    └── .env
```

## 快速开始

### 前置要求

- Node.js 18+ 
- MySQL 8.0+
- npm 或 yarn

### 1. 配置数据库

确保 MySQL 已安装并运行，然后创建数据库（或者让初始化脚本自动创建）。

修改 `server/.env` 文件中的数据库配置：

```env
# 服务器配置
PORT=3001
NODE_ENV=development

# JWT 密钥
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production
JWT_EXPIRES_IN=7d

# MySQL 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_database_password
DB_NAME=survey_app
```

### 2. 安装依赖

```bash
# 安装后端依赖
cd server
npm install

# 安装前端依赖
cd ../client
npm install
```

### 3. 初始化数据库

```bash
cd server

# 编译 TypeScript
npm run build

# 运行数据库初始化脚本
npx ts-node src/config/initDatabase.ts
```

或者使用编译后的文件：

```bash
cd server
npm run build
node dist/config/initDatabase.js
```

### 4. 启动后端服务器

```bash
cd server

# 开发模式（使用 ts-node）
npm run dev

# 或者生产模式
npm run build
npm start
```

后端将在 `http://localhost:3001` 启动。

### 5. 启动前端开发服务器

```bash
cd client
npm run dev
```

前端将在 `http://localhost:3000` 启动。

### 6. 访问应用

- 前端地址: `http://localhost:3000`
- 后端 API: `http://localhost:3001`

## API 接口

### 认证接口

| 方法 | 路径 | 描述 | 认证 |
|------|------|------|------|
| POST | /api/auth/register | 用户注册 | 否 |
| POST | /api/auth/login | 用户登录 | 否 |
| GET | /api/auth/me | 获取当前用户信息 | 是 |

### 问卷接口

| 方法 | 路径 | 描述 | 认证 |
|------|------|------|------|
| POST | /api/surveys | 创建问卷 | 是 |
| GET | /api/surveys/:code | 获取问卷详情（用于填写） | 否 |
| POST | /api/surveys/:code/submit | 提交问卷回答 | 否 |
| GET | /api/surveys/results/:code | 获取问卷统计结果 | 否 |

## 使用流程示例

1. 访问 `http://localhost:3000`
2. 点击"登录"按钮，注册或登录账号
3. 点击"创建问卷"，输入标题、描述，添加问题
4. 提交后获取填写链接和结果链接
5. 将填写链接分享给他人填写
6. 通过结果链接查看统计分析

## 故障排除

### 常见问题

#### 1. 数据库连接失败

**错误信息**: `ER_ACCESS_DENIED_ERROR` 或 `ECONNREFUSED`

**解决方法**:
- 确保 MySQL 服务正在运行
- 检查 `server/.env` 中的数据库配置是否正确
- 确认数据库用户有正确的权限
- 检查防火墙是否阻止了 MySQL 端口（默认 3306）

#### 2. 初始化数据库失败

**错误信息**: `ER_DBACCESS_DENIED_ERROR` 或 `ER_SYNTAX_ERROR`

**解决方法**:
- 确保数据库用户有创建数据库的权限
- 检查 MySQL 版本是否支持所有 SQL 语法（需要 MySQL 8.0+）
- 尝试手动创建数据库：
  ```sql
  CREATE DATABASE survey_app DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  ```

#### 3. 前端 API 调用失败

**错误信息**: `NetworkError` 或 `CORS 错误`

**解决方法**:
- 确保后端服务器正在运行（端口 3001）
- 检查 `client/.env.local` 中的 `NEXT_PUBLIC_API_URL` 是否正确
- 确认后端 CORS 配置允许前端域名访问

#### 4. TypeScript 编译错误

**错误信息**: 各种类型错误

**解决方法**:
- 确保所有依赖都已正确安装
- 删除 `node_modules` 和 `package-lock.json`，然后重新运行 `npm install`
- 检查 TypeScript 版本是否兼容

#### 5. 端口被占用

**错误信息**: `EADDRINUSE`

**解决方法**:
- 找到并终止占用端口的进程
- 或者修改 `server/.env` 中的 `PORT` 配置
- 前端端口可以通过 `package.json` 中的脚本修改

### 调试技巧

1. **查看后端日志**: 后端会在控制台输出详细的错误信息和 SQL 查询日志
2. **浏览器开发者工具**: 使用 Network 标签页检查 API 请求和响应
3. **检查环境变量**: 确认所有环境变量都已正确设置
4. **测试 API**: 使用 Postman 或 curl 直接测试后端 API

### 重置数据库

如果需要完全重置数据库，可以：

1. 删除现有数据库：
   ```sql
   DROP DATABASE IF EXISTS survey_app;
   ```

2. 重新运行初始化脚本：
   ```bash
   cd server
   npx ts-node src/config/initDatabase.ts
   ```

## 开发说明

### 前端开发

- 使用 Next.js 14 的 App Router
- 样式使用 Tailwind CSS
- API 调用使用 `src/lib/api.ts` 中的工具函数
- 页面组件位于 `src/app` 目录下

### 后端开发

- 使用 Express + TypeScript
- 数据库使用 mysql2/promise
- JWT 认证中间件位于 `src/middleware/auth.ts`
- 控制器位于 `src/controllers` 目录
- 路由位于 `src/routes` 目录

### 数据库设计

- **users**: 用户表
- **surveys**: 问卷表
- **questions**: 问题表
- **options**: 选项表
- **responses**: 回答记录表
- **answers**: 回答详情表

## 生产部署

### 环境变量

在生产环境中，确保设置以下环境变量：

#### 后端环境变量
```env
PORT=3001
NODE_ENV=production
JWT_SECRET=your_secure_jwt_secret_key
JWT_EXPIRES_IN=7d
DB_HOST=your_database_host
DB_PORT=3306
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=survey_app
```

#### 前端环境变量
```env
NEXT_PUBLIC_API_URL=https://your-api-domain.com/api
```

### 构建命令

```bash
# 构建后端
cd server
npm run build

# 构建前端
cd ../client
npm run build
```

### 启动命令

```bash
# 启动后端
cd server
npm start

# 启动前端
cd ../client
npm start
```

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！
