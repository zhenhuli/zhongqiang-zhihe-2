const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let courses = [
  { id: 1, name: '高等数学', teacher: '张教授', remaining: 50, total: 50, time: '周一 09:00-11:00', room: '教学楼A101' },
  { id: 2, name: '线性代数', teacher: '李教授', remaining: 40, total: 40, time: '周二 14:00-16:00', room: '教学楼A202' },
  { id: 3, name: '概率论与数理统计', teacher: '王教授', remaining: 45, total: 45, time: '周三 09:00-11:00', room: '教学楼B101' },
  { id: 4, name: '大学物理', teacher: '赵教授', remaining: 35, total: 35, time: '周四 14:00-16:00', room: '教学楼B202' },
  { id: 5, name: '计算机程序设计', teacher: '刘教授', remaining: 30, total: 30, time: '周五 09:00-11:00', room: '计算机中心C101' },
  { id: 6, name: '数据结构与算法', teacher: '陈教授', remaining: 25, total: 25, time: '周二 09:00-11:00', room: '计算机中心C201' },
];

let enrollments = {};
let courseEnrollments = {};
let registrationConfig = {
  startTime: Date.now() + 60000,
  endTime: Date.now() + 3600000,
  maxCoursesPerStudent: 4
};

const COURSES_FILE = path.join(DATA_DIR, 'courses.json');
const ENROLLMENTS_FILE = path.join(DATA_DIR, 'enrollments.json');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');

const loadData = () => {
  try {
    if (fs.existsSync(COURSES_FILE)) {
      const coursesData = fs.readFileSync(COURSES_FILE, 'utf8');
      courses = JSON.parse(coursesData);
    } else {
      fs.writeFileSync(COURSES_FILE, JSON.stringify(courses, null, 2));
    }
    
    if (fs.existsSync(ENROLLMENTS_FILE)) {
      const enrollmentsData = fs.readFileSync(ENROLLMENTS_FILE, 'utf8');
      const data = JSON.parse(enrollmentsData);
      enrollments = data.enrollments || {};
      courseEnrollments = data.courseEnrollments || {};
    } else {
      fs.writeFileSync(ENROLLMENTS_FILE, JSON.stringify({ enrollments, courseEnrollments }, null, 2));
    }
    
    if (fs.existsSync(CONFIG_FILE)) {
      const configData = fs.readFileSync(CONFIG_FILE, 'utf8');
      registrationConfig = JSON.parse(configData);
    } else {
      fs.writeFileSync(CONFIG_FILE, JSON.stringify(registrationConfig, null, 2));
    }
  } catch (error) {
    console.error('Error loading data:', error);
  }
};

const saveData = () => {
  try {
    fs.writeFileSync(COURSES_FILE, JSON.stringify(courses, null, 2));
    fs.writeFileSync(ENROLLMENTS_FILE, JSON.stringify({ enrollments, courseEnrollments }, null, 2));
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(registrationConfig, null, 2));
  } catch (error) {
    console.error('Error saving data:', error);
  }
};

loadData();

const getRegistrationStatus = () => {
  const now = Date.now();
  if (now < registrationConfig.startTime) {
    return {
      status: 'not_started',
      message: '选课尚未开始',
      timeRemaining: registrationConfig.startTime - now
    };
  } else if (now > registrationConfig.endTime) {
    return {
      status: 'ended',
      message: '选课已经结束',
      timeRemaining: 0
    };
  } else {
    return {
      status: 'active',
      message: '选课进行中',
      timeRemaining: registrationConfig.endTime - now
    };
  }
};

app.get('/api/courses', (req, res) => {
  res.json({
    success: true,
    data: courses
  });
});

app.get('/api/registration-status', (req, res) => {
  res.json({
    success: true,
    data: getRegistrationStatus()
  });
});

app.post('/api/enroll', (req, res) => {
  const { studentId, courseId } = req.body;
  
  if (!studentId || !courseId) {
    return res.status(400).json({
      success: false,
      message: '学生ID和课程ID不能为空'
    });
  }
  
  const regStatus = getRegistrationStatus();
  if (regStatus.status !== 'active') {
    return res.status(400).json({
      success: false,
      message: regStatus.message
    });
  }
  
  const course = courses.find(c => c.id === courseId);
  if (!course) {
    return res.status(404).json({
      success: false,
      message: '课程不存在'
    });
  }
  
  if (course.remaining <= 0) {
    return res.status(400).json({
      success: false,
      message: '课程名额已满'
    });
  }
  
  if (!enrollments[studentId]) {
    enrollments[studentId] = [];
  }
  
  if (enrollments[studentId].includes(courseId)) {
    return res.status(400).json({
      success: false,
      message: '您已经选了这门课程'
    });
  }
  
  if (enrollments[studentId].length >= registrationConfig.maxCoursesPerStudent) {
    return res.status(400).json({
      success: false,
      message: `您最多只能选择${registrationConfig.maxCoursesPerStudent}门课程`
    });
  }
  
  course.remaining--;
  enrollments[studentId].push(courseId);
  
  if (!courseEnrollments[courseId]) {
    courseEnrollments[courseId] = [];
  }
  courseEnrollments[courseId].push(studentId);
  
  saveData();
  
  res.json({
    success: true,
    message: '选课成功',
    data: {
      course,
      enrolledCourses: enrollments[studentId]
    }
  });
});

app.post('/api/drop', (req, res) => {
  const { studentId, courseId } = req.body;
  
  if (!studentId || !courseId) {
    return res.status(400).json({
      success: false,
      message: '学生ID和课程ID不能为空'
    });
  }
  
  const regStatus = getRegistrationStatus();
  if (regStatus.status !== 'active') {
    return res.status(400).json({
      success: false,
      message: regStatus.message
    });
  }
  
  const course = courses.find(c => c.id === courseId);
  if (!course) {
    return res.status(404).json({
      success: false,
      message: '课程不存在'
    });
  }
  
  if (!enrollments[studentId] || !enrollments[studentId].includes(courseId)) {
    return res.status(400).json({
      success: false,
      message: '您没有选择这门课程'
    });
  }
  
  enrollments[studentId] = enrollments[studentId].filter(id => id !== courseId);
  course.remaining++;
  
  if (courseEnrollments[courseId]) {
    courseEnrollments[courseId] = courseEnrollments[courseId].filter(id => id !== studentId);
  }
  
  saveData();
  
  res.json({
    success: true,
    message: '退课成功',
    data: {
      course,
      enrolledCourses: enrollments[studentId]
    }
  });
});

app.get('/api/my-courses/:studentId', (req, res) => {
  const { studentId } = req.params;
  
  if (!studentId) {
    return res.status(400).json({
      success: false,
      message: '学生ID不能为空'
    });
  }
  
  const studentEnrollments = enrollments[studentId] || [];
  const enrolledCourses = courses.filter(course => studentEnrollments.includes(course.id));
  
  res.json({
    success: true,
    data: {
      enrolledCourses,
      count: enrolledCourses.length,
      maxAllowed: registrationConfig.maxCoursesPerStudent
    }
  });
});

app.post('/api/reset-registration', (req, res) => {
  const { startTime, endTime, maxCourses } = req.body;
  
  if (startTime) {
    registrationConfig.startTime = startTime;
  } else {
    registrationConfig.startTime = Date.now() + 60000;
  }
  
  if (endTime) {
    registrationConfig.endTime = endTime;
  } else {
    registrationConfig.endTime = Date.now() + 3600000;
  }
  
  if (maxCourses) {
    registrationConfig.maxCoursesPerStudent = maxCourses;
  }
  
  saveData();
  
  res.json({
    success: true,
    message: '选课配置已重置',
    data: {
      registrationConfig,
      status: getRegistrationStatus()
    }
  });
});

app.post('/api/reset-courses', (req, res) => {
  courses = [
    { id: 1, name: '高等数学', teacher: '张教授', remaining: 50, total: 50, time: '周一 09:00-11:00', room: '教学楼A101' },
    { id: 2, name: '线性代数', teacher: '李教授', remaining: 40, total: 40, time: '周二 14:00-16:00', room: '教学楼A202' },
    { id: 3, name: '概率论与数理统计', teacher: '王教授', remaining: 45, total: 45, time: '周三 09:00-11:00', room: '教学楼B101' },
    { id: 4, name: '大学物理', teacher: '赵教授', remaining: 35, total: 35, time: '周四 14:00-16:00', room: '教学楼B202' },
    { id: 5, name: '计算机程序设计', teacher: '刘教授', remaining: 30, total: 30, time: '周五 09:00-11:00', room: '计算机中心C101' },
    { id: 6, name: '数据结构与算法', teacher: '陈教授', remaining: 25, total: 25, time: '周二 09:00-11:00', room: '计算机中心C201' },
  ];
  
  enrollments = {};
  courseEnrollments = {};
  
  saveData();
  
  res.json({
    success: true,
    message: '课程数据已重置',
    data: courses
  });
});

app.listen(PORT, () => {
  console.log(`Course selection server running on http://localhost:${PORT}`);
  console.log('API Endpoints:');
  console.log('  GET  /api/courses              - 获取课程列表');
  console.log('  GET  /api/registration-status  - 获取选课状态');
  console.log('  POST /api/enroll               - 选课');
  console.log('  POST /api/drop                 - 退课');
  console.log('  GET  /api/my-courses/:studentId - 获取个人已选课程');
  console.log('  POST /api/reset-registration   - 重置选课配置');
  console.log('  POST /api/reset-courses        - 重置课程数据');
});
