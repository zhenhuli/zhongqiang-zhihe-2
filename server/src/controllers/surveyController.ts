import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import pool from '../config/database';

// 生成唯一的短代码
const generateShortCode = (): string => {
  return uuidv4().replace(/-/g, '').substring(0, 12);
};

// 问卷问题类型
interface Question {
  id: number;
  type: 'single' | 'multiple' | 'text';
  title: string;
  options: string[];
  required: boolean;
}

// 创建问卷
export const createSurvey = async (req: Request, res: Response) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();

    const userId = req.user?.userId;
    const { title, description, questions } = req.body;

    // 验证输入
    if (!title || !title.trim()) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: '问卷标题不能为空',
      });
    }

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: '问卷至少需要一个问题',
      });
    }

    // 生成唯一的代码
    let fillCode: string;
    let resultCode: string;
    let isUnique = false;

    while (!isUnique) {
      fillCode = generateShortCode();
      resultCode = generateShortCode();

      const [existingCodes] = await connection.query(
        'SELECT id FROM surveys WHERE fill_code = ? OR result_code = ?',
        [fillCode, resultCode]
      );

      if (Array.isArray(existingCodes) && existingCodes.length === 0) {
        isUnique = true;
      }
    }

    // 插入问卷
    const [surveyResult] = await connection.query(
      'INSERT INTO surveys (user_id, title, description, fill_code, result_code) VALUES (?, ?, ?, ?, ?)',
      [userId, title.trim(), description?.trim() || null, fillCode, resultCode]
    );

    const surveyInsertResult = surveyResult as { insertId: number };
    const surveyId = surveyInsertResult.insertId;

    // 插入问题和选项
    for (let i = 0; i < questions.length; i++) {
      const question: Question = questions[i];

      // 验证问题
      if (!question.title || !question.title.trim()) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: `问题 ${i + 1} 的标题不能为空`,
        });
      }

      if (!['single', 'multiple', 'text'].includes(question.type)) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: `问题 ${i + 1} 的类型无效`,
        });
      }

      if (question.type !== 'text' && (!question.options || question.options.length < 2)) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: `问题 ${i + 1} 至少需要两个选项`,
        });
      }

      // 插入问题
      const [questionResult] = await connection.query(
        'INSERT INTO questions (survey_id, question_text, question_type, is_required, `order`) VALUES (?, ?, ?, ?, ?)',
        [surveyId, question.title.trim(), question.type, question.required ?? true, i]
      );

      const questionInsertResult = questionResult as { insertId: number };
      const questionId = questionInsertResult.insertId;

      // 插入选项（仅针对选择题）
      if (question.type !== 'text' && question.options) {
        for (let j = 0; j < question.options.length; j++) {
          const optionText = question.options[j];
          
          if (!optionText || !optionText.trim()) {
            await connection.rollback();
            return res.status(400).json({
              success: false,
              message: `问题 ${i + 1} 的选项 ${j + 1} 不能为空`,
            });
          }

          await connection.query(
            'INSERT INTO options (question_id, option_text, `order`) VALUES (?, ?, ?)',
            [questionId, optionText.trim(), j]
          );
        }
      }
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: '问卷创建成功',
      data: {
        surveyId,
        fillCode,
        resultCode,
        fillLink: `/fill/${fillCode}`,
        resultLink: `/result/${resultCode}`,
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error('创建问卷错误:', error);
    return res.status(500).json({
      success: false,
      message: '服务器内部错误',
    });
  } finally {
    connection.release();
  }
};

// 获取问卷详情（用于填写）
export const getSurveyByFillCode = async (req: Request, res: Response) => {
  try {
    const { code } = req.params;

    // 查找问卷
    const [surveys] = await pool.query(
      'SELECT id, title, description, is_active FROM surveys WHERE fill_code = ?',
      [code]
    );

    if (!Array.isArray(surveys) || surveys.length === 0) {
      return res.status(404).json({
        success: false,
        message: '问卷不存在',
      });
    }

    const survey = surveys[0] as { id: number; title: string; description: string | null; is_active: boolean };

    if (!survey.is_active) {
      return res.status(404).json({
        success: false,
        message: '问卷已关闭',
      });
    }

    // 获取问题
    const [questions] = await pool.query(
      'SELECT id, question_text, question_type, is_required FROM questions WHERE survey_id = ? ORDER BY `order` ASC',
      [survey.id]
    );

    const questionsArray = Array.isArray(questions) ? questions : [];
    const formattedQuestions: any[] = [];

    for (const question of questionsArray) {
      const q = question as { id: number; question_text: string; question_type: string; is_required: boolean };
      
      const formattedQuestion: any = {
        id: q.id,
        title: q.question_text,
        type: q.question_type,
        required: q.is_required,
        options: [],
      };

      // 获取选项（仅针对选择题）
      if (q.question_type !== 'text') {
        const [options] = await pool.query(
          'SELECT id, option_text FROM options WHERE question_id = ? ORDER BY `order` ASC',
          [q.id]
        );
        
        const optionsArray = Array.isArray(options) ? options : [];
        formattedQuestion.options = optionsArray.map((opt: any) => opt.option_text);
      }

      formattedQuestions.push(formattedQuestion);
    }

    return res.status(200).json({
      success: true,
      data: {
        title: survey.title,
        description: survey.description,
        questions: formattedQuestions,
      },
    });
  } catch (error) {
    console.error('获取问卷错误:', error);
    return res.status(500).json({
      success: false,
      message: '服务器内部错误',
    });
  }
};

// 提交问卷回答
export const submitSurvey = async (req: Request, res: Response) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();

    const { code } = req.params;
    const { answers } = req.body;

    // 查找问卷
    const [surveys] = await connection.query(
      'SELECT id, title, is_active FROM surveys WHERE fill_code = ?',
      [code]
    );

    if (!Array.isArray(surveys) || surveys.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: '问卷不存在',
      });
    }

    const survey = surveys[0] as { id: number; title: string; is_active: boolean };

    if (!survey.is_active) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: '问卷已关闭',
      });
    }

    // 获取所有问题
    const [questions] = await connection.query(
      'SELECT id, question_text, question_type, is_required FROM questions WHERE survey_id = ? ORDER BY `order` ASC',
      [survey.id]
    );

    const questionsArray = Array.isArray(questions) ? questions : [];

    // 验证必填问题
    for (const question of questionsArray) {
      const q = question as { id: number; question_text: string; question_type: string; is_required: boolean };
      
      if (q.is_required) {
        const answer = answers[q.id];
        
        if (answer === undefined || answer === null) {
          await connection.rollback();
          return res.status(400).json({
            success: false,
            message: `请完成必填问题：${q.question_text}`,
          });
        }

        if (q.question_type === 'multiple') {
          if (!Array.isArray(answer) || answer.length === 0) {
            await connection.rollback();
            return res.status(400).json({
              success: false,
              message: `请完成必填问题：${q.question_text}`,
            });
          }
        } else if (q.question_type === 'text') {
          if (typeof answer !== 'string' || answer.trim() === '') {
            await connection.rollback();
            return res.status(400).json({
              success: false,
              message: `请完成必填问题：${q.question_text}`,
            });
          }
        }
      }
    }

    // 创建回答记录
    const respondentIp = req.ip || req.headers['x-forwarded-for'] || null;
    const respondentUserAgent = req.headers['user-agent'] || null;

    const [responseResult] = await connection.query(
      'INSERT INTO responses (survey_id, respondent_ip, respondent_user_agent) VALUES (?, ?, ?)',
      [survey.id, respondentIp, respondentUserAgent]
    );

    const responseInsertResult = responseResult as { insertId: number };
    const responseId = responseInsertResult.insertId;

    // 插入每个问题的回答
    for (const question of questionsArray) {
      const q = question as { id: number; question_type: string };
      const answer = answers[q.id];

      if (answer === undefined || answer === null) {
        continue;
      }

      if (q.question_type === 'text') {
        // 填空题
        await connection.query(
          'INSERT INTO answers (response_id, question_id, answer_text) VALUES (?, ?, ?)',
          [responseId, q.id, typeof answer === 'string' ? answer.trim() : '']
        );
      } else {
        // 单选题或多选题
        const selectedOptions: string[] = q.question_type === 'multiple' 
          ? (Array.isArray(answer) ? answer : [])
          : [answer];

        // 获取所有选项
        const [options] = await connection.query(
          'SELECT id, option_text FROM options WHERE question_id = ?',
          [q.id]
        );

        const optionsArray = Array.isArray(options) ? options : [];
        const optionMap = new Map<string, number>();
        
        for (const opt of optionsArray) {
          const o = opt as { id: number; option_text: string };
          optionMap.set(o.option_text, o.id);
        }

        // 插入每个选中的选项
        for (const selectedOption of selectedOptions) {
          const optionId = optionMap.get(selectedOption);
          
          if (optionId !== undefined) {
            await connection.query(
              'INSERT INTO answers (response_id, question_id, option_id, answer_text) VALUES (?, ?, ?, ?)',
              [responseId, q.id, optionId, selectedOption]
            );
          }
        }
      }
    }

    await connection.commit();

    return res.status(200).json({
      success: true,
      message: '问卷提交成功',
    });
  } catch (error) {
    await connection.rollback();
    console.error('提交问卷错误:', error);
    return res.status(500).json({
      success: false,
      message: '服务器内部错误',
    });
  } finally {
    connection.release();
  }
};

// 获取问卷统计结果
export const getSurveyResults = async (req: Request, res: Response) => {
  try {
    const { code } = req.params;

    // 查找问卷
    const [surveys] = await pool.query(
      'SELECT id, title, description FROM surveys WHERE result_code = ?',
      [code]
    );

    if (!Array.isArray(surveys) || surveys.length === 0) {
      return res.status(404).json({
        success: false,
        message: '问卷不存在',
      });
    }

    const survey = surveys[0] as { id: number; title: string; description: string | null };

    // 获取总回答数
    const [responseCounts] = await pool.query(
      'SELECT COUNT(*) as total FROM responses WHERE survey_id = ?',
      [survey.id]
    );

    const totalResponses = Array.isArray(responseCounts) && responseCounts.length > 0 
      ? (responseCounts[0] as { total: number }).total 
      : 0;

    // 获取问题
    const [questions] = await pool.query(
      'SELECT id, question_text, question_type FROM questions WHERE survey_id = ? ORDER BY `order` ASC',
      [survey.id]
    );

    const questionsArray = Array.isArray(questions) ? questions : [];
    const questionStats: any[] = [];

    for (const question of questionsArray) {
      const q = question as { id: number; question_text: string; question_type: string };
      
      const stat: any = {
        questionId: q.id,
        title: q.question_text,
        type: q.question_type,
      };

      if (q.question_type === 'text') {
        // 填空题：获取所有文本回答
        const [textAnswers] = await pool.query(
          'SELECT answer_text FROM answers WHERE question_id = ? AND answer_text IS NOT NULL AND answer_text != "" ORDER BY created_at ASC',
          [q.id]
        );

        const textAnswersArray = Array.isArray(textAnswers) ? textAnswers : [];
        stat.textAnswers = textAnswersArray.map((a: any) => a.answer_text);
      } else {
        // 选择题：获取选项统计
        const [optionStats] = await pool.query(
          `SELECT 
            o.option_text,
            COUNT(a.id) as count
          FROM options o
          LEFT JOIN answers a ON o.id = a.option_id AND a.question_id = ?
          WHERE o.question_id = ?
          GROUP BY o.id, o.option_text
          ORDER BY o.\`order\` ASC`,
          [q.id, q.id]
        );

        const optionStatsArray = Array.isArray(optionStats) ? optionStats : [];
        
        // 计算百分比
        stat.options = optionStatsArray.map((opt: any) => {
          const count = opt.count || 0;
          const percentage = totalResponses > 0 ? (count / totalResponses) * 100 : 0;
          return {
            text: opt.option_text,
            count,
            percentage,
          };
        });
      }

      questionStats.push(stat);
    }

    return res.status(200).json({
      success: true,
      data: {
        title: survey.title,
        description: survey.description,
        totalResponses,
        questionStats,
      },
    });
  } catch (error) {
    console.error('获取问卷结果错误:', error);
    return res.status(500).json({
      success: false,
      message: '服务器内部错误',
    });
  }
};
