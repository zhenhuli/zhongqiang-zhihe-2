import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

const initDatabase = async () => {
  try {
    // 先不指定数据库名连接，以便创建数据库
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true,
    });

    console.log('正在初始化数据库...');

    // 读取 SQL 文件
    const sqlPath = path.join(__dirname, 'init.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');

    // 执行 SQL 语句
    await connection.query(sqlContent);

    console.log('数据库初始化成功！');
    console.log('已创建的表: users, surveys, questions, options, responses, answers');
    
    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error('数据库初始化失败:', error);
    process.exit(1);
  }
};

initDatabase();
