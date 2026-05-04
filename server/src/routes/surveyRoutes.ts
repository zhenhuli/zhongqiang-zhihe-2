import { Router } from 'express';
import { createSurvey, getSurveyByFillCode, submitSurvey, getSurveyResults } from '../controllers/surveyController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// 创建问卷（需要登录）
router.post('/', authenticateToken, createSurvey);

// 获取问卷详情（用于填写，不需要登录）
router.get('/:code', getSurveyByFillCode);

// 提交问卷回答（不需要登录）
router.post('/:code/submit', submitSurvey);

// 获取问卷统计结果（不需要登录，但需要正确的结果代码）
router.get('/results/:code', getSurveyResults);

export default router;
