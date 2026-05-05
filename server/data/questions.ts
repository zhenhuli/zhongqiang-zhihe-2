export interface Question {
  id: number;
  category: string;
  categoryId: number;
  difficulty: 'easy' | 'medium' | 'hard';
  type: 'single' | 'multiple' | 'judge';
  title: string;
  options: string[];
  answer: number[];
  explanation: string;
}

export interface Category {
  id: number;
  name: string;
  description: string;
}

export const categories: Category[] = [
  { id: 1, name: 'JavaScript', description: 'JavaScript基础与进阶题目' },
  { id: 2, name: 'TypeScript', description: 'TypeScript类型系统与特性' },
  { id: 3, name: 'Vue.js', description: 'Vue.js框架相关题目' },
  { id: 4, name: 'React', description: 'React框架相关题目' },
  { id: 5, name: 'CSS', description: 'CSS样式与布局相关题目' },
  { id: 6, name: 'HTML', description: 'HTML基础与语义化' },
  { id: 7, name: 'Node.js', description: 'Node.js后端开发' },
  { id: 8, name: '算法', description: '数据结构与算法题目' }
];

export const questions: Question[] = [
  // JavaScript - 简单
  {
    id: 1,
    category: 'JavaScript',
    categoryId: 1,
    difficulty: 'easy',
    type: 'single',
    title: '以下哪个不是JavaScript的基本数据类型？',
    options: ['String', 'Number', 'Array', 'Boolean'],
    answer: [2],
    explanation: 'JavaScript的基本数据类型包括：String、Number、Boolean、Null、Undefined、Symbol和BigInt。Array是引用数据类型。'
  },
  {
    id: 2,
    category: 'JavaScript',
    categoryId: 1,
    difficulty: 'easy',
    type: 'single',
    title: 'JavaScript中，以下哪个方法可以用于数组遍历？',
    options: ['forEach()', 'push()', 'pop()', 'slice()'],
    answer: [0],
    explanation: 'forEach()方法用于遍历数组，对数组的每个元素执行一次提供的函数。push()、pop()用于添加/删除元素，slice()用于截取数组。'
  },
  {
    id: 3,
    category: 'JavaScript',
    categoryId: 1,
    difficulty: 'easy',
    type: 'judge',
    title: '在JavaScript中，"==="运算符会进行类型转换。',
    options: ['正确', '错误'],
    answer: [1],
    explanation: '=== 是严格相等运算符，不会进行类型转换。== 是抽象相等运算符，会进行类型转换。'
  },
  // JavaScript - 中等
  {
    id: 4,
    category: 'JavaScript',
    categoryId: 1,
    difficulty: 'medium',
    type: 'single',
    title: '以下关于闭包的描述，错误的是？',
    options: [
      '闭包可以访问外部函数的变量',
      '闭包会使变量始终保存在内存中',
      '闭包只能在函数内部使用',
      '闭包可以用于实现私有变量'
    ],
    answer: [2],
    explanation: '闭包是指有权访问另一个函数作用域中变量的函数。闭包不仅可以在函数内部使用，还可以通过返回函数的方式在外部使用。'
  },
  {
    id: 5,
    category: 'JavaScript',
    categoryId: 1,
    difficulty: 'medium',
    type: 'multiple',
    title: '以下哪些方法会改变原数组？（多选）',
    options: ['sort()', 'map()', 'filter()', 'splice()'],
    answer: [0, 3],
    explanation: 'sort()和splice()方法会改变原数组。map()和filter()方法会返回新数组，不会改变原数组。'
  },
  // JavaScript - 困难
  {
    id: 6,
    category: 'JavaScript',
    categoryId: 1,
    difficulty: 'hard',
    type: 'single',
    title: '关于Promise.all()和Promise.allSettled()的区别，以下说法正确的是？',
    options: [
      '两者没有区别，功能完全相同',
      'Promise.all()只要有一个Promise失败就会立即失败，而Promise.allSettled()会等待所有Promise完成',
      'Promise.allSettled()只要有一个Promise失败就会立即失败',
      '两者都只能处理成功的Promise'
    ],
    answer: [1],
    explanation: 'Promise.all()是短路的，只要有一个Promise被reject，整个Promise就会立即reject。而Promise.allSettled()会等待所有Promise完成（无论是fulfilled还是rejected），然后返回一个包含每个Promise结果的数组。'
  },
  // TypeScript - 简单
  {
    id: 7,
    category: 'TypeScript',
    categoryId: 2,
    difficulty: 'easy',
    type: 'single',
    title: 'TypeScript是什么？',
    options: [
      '一种新的编程语言，与JavaScript完全无关',
      'JavaScript的超集，添加了类型系统',
      'JavaScript的解释器',
      'JavaScript的编译器'
    ],
    answer: [1],
    explanation: 'TypeScript是JavaScript的超集，它为JavaScript添加了可选的静态类型和基于类的面向对象编程。TypeScript可以编译成纯JavaScript运行。'
  },
  {
    id: 8,
    category: 'TypeScript',
    categoryId: 2,
    difficulty: 'easy',
    type: 'judge',
    title: 'TypeScript中的类型注解是可选的。',
    options: ['正确', '错误'],
    answer: [0],
    explanation: 'TypeScript支持类型推断，如果没有显式指定类型注解，TypeScript会根据上下文自动推断变量的类型。所以类型注解是可选的。'
  },
  // TypeScript - 中等
  {
    id: 9,
    category: 'TypeScript',
    categoryId: 2,
    difficulty: 'medium',
    type: 'single',
    title: '以下哪个不是TypeScript的高级类型？',
    options: ['联合类型', '交叉类型', '泛型', '原型类型'],
    answer: [3],
    explanation: 'TypeScript的高级类型包括：联合类型（Union Types）、交叉类型（Intersection Types）、泛型（Generics）、条件类型（Conditional Types）、映射类型（Mapped Types）等。原型类型不是TypeScript的概念。'
  },
  {
    id: 10,
    category: 'TypeScript',
    categoryId: 2,
    difficulty: 'medium',
    type: 'multiple',
    title: '以下关于interface和type的描述，正确的是？（多选）',
    options: [
      'interface可以被继承，type不能',
      '两者都可以用于描述对象结构',
      'type可以使用联合类型和交叉类型',
      'interface可以合并声明'
    ],
    answer: [1, 2, 3],
    explanation: 'interface和type都可以描述对象结构。type可以使用联合类型、交叉类型等。interface支持声明合并（declaration merging），可以多次声明同一个接口并自动合并。interface可以通过extends继承，type可以通过&实现类似的效果。'
  },
  // Vue.js - 简单
  {
    id: 11,
    category: 'Vue.js',
    categoryId: 3,
    difficulty: 'easy',
    type: 'single',
    title: 'Vue.js中，以下哪个指令用于双向数据绑定？',
    options: ['v-bind', 'v-model', 'v-if', 'v-for'],
    answer: [1],
    explanation: 'v-model用于在表单输入和应用状态之间创建双向数据绑定。v-bind用于单向数据绑定（从数据到视图），v-if用于条件渲染，v-for用于列表渲染。'
  },
  {
    id: 12,
    category: 'Vue.js',
    categoryId: 3,
    difficulty: 'easy',
    type: 'judge',
    title: 'Vue 3中，Composition API只能使用setup()函数。',
    options: ['正确', '错误'],
    answer: [1],
    explanation: 'Vue 3中，Composition API除了可以在setup()函数中使用，还可以使用<script setup>语法糖，这是更简洁的写法。'
  },
  // Vue.js - 中等
  {
    id: 13,
    category: 'Vue.js',
    categoryId: 3,
    difficulty: 'medium',
    type: 'single',
    title: '关于Vue的生命周期钩子，以下说法错误的是？',
    options: [
      'created钩子中可以访问data中的数据',
      'mounted钩子中可以访问DOM元素',
      'beforeUnmount是Vue 3中新增的钩子',
      'updated钩子会在每次数据变化后调用，只执行一次'
    ],
    answer: [3],
    explanation: 'updated钩子会在每次数据变化导致DOM更新后调用，不是只执行一次。每次响应式数据变化导致视图更新，updated都会被调用。'
  },
  // React - 简单
  {
    id: 14,
    category: 'React',
    categoryId: 4,
    difficulty: 'easy',
    type: 'single',
    title: 'React中，以下哪个Hook用于管理组件状态？',
    options: ['useEffect', 'useState', 'useContext', 'useRef'],
    answer: [1],
    explanation: 'useState是React中用于管理组件状态的Hook。useEffect用于处理副作用，useContext用于访问Context，useRef用于创建可变的引用。'
  },
  {
    id: 15,
    category: 'React',
    categoryId: 4,
    difficulty: 'easy',
    type: 'judge',
    title: 'JSX是JavaScript的扩展语法，必须经过编译才能在浏览器中运行。',
    options: ['正确', '错误'],
    answer: [0],
    explanation: 'JSX是JavaScript的语法扩展，看起来类似于HTML。浏览器无法直接理解JSX，需要通过Babel等工具编译成纯JavaScript代码才能运行。'
  },
  // React - 中等
  {
    id: 16,
    category: 'React',
    categoryId: 4,
    difficulty: 'medium',
    type: 'multiple',
    title: '以下关于useEffect的描述，正确的是？（多选）',
    options: [
      'useEffect可以模拟类组件的生命周期',
      '第二个参数是空数组时，effect只在组件挂载时执行一次',
      'useEffect不能有返回值',
      'useEffect可以用于数据获取、订阅等副作用操作'
    ],
    answer: [0, 1, 3],
    explanation: 'useEffect可以模拟componentDidMount、componentDidUpdate和componentWillUnmount的组合。第二个参数是空数组时，effect只执行一次。useEffect可以返回一个清理函数，用于取消订阅等操作。useEffect用于处理副作用如数据获取、订阅等。'
  },
  // CSS - 简单
  {
    id: 17,
    category: 'CSS',
    categoryId: 5,
    difficulty: 'easy',
    type: 'single',
    title: 'CSS中，以下哪个属性用于设置元素的外边距？',
    options: ['padding', 'margin', 'border', 'outline'],
    answer: [1],
    explanation: 'margin用于设置元素的外边距。padding用于内边距，border用于边框，outline用于轮廓线。'
  },
  {
    id: 18,
    category: 'CSS',
    categoryId: 5,
    difficulty: 'easy',
    type: 'judge',
    title: '在CSS中，id选择器的优先级高于class选择器。',
    options: ['正确', '错误'],
    answer: [0],
    explanation: 'CSS选择器的优先级从高到低大致为：!important > 内联样式 > id选择器 > class选择器/属性选择器/伪类 > 标签选择器 > 通配符选择器。'
  },
  // CSS - 中等
  {
    id: 19,
    category: 'CSS',
    categoryId: 5,
    difficulty: 'medium',
    type: 'single',
    title: '关于Flex布局，以下说法错误的是？',
    options: [
      'justify-content用于主轴上的对齐',
      'align-items用于交叉轴上的对齐',
      'flex-direction: column会让主轴变成垂直方向',
      'Flex布局只能在父元素上设置属性，子元素不能设置任何Flex属性'
    ],
    answer: [3],
    explanation: '子元素也可以设置Flex属性，如flex-grow、flex-shrink、flex-basis、order、align-self等。这些属性可以控制子元素在Flex容器中的行为。'
  },
  // CSS - 困难
  {
    id: 20,
    category: 'CSS',
    categoryId: 5,
    difficulty: 'hard',
    type: 'single',
    title: '关于CSS Grid布局，以下说法错误的是？',
    options: [
      'Grid是二维布局系统，可以同时控制行和列',
      'grid-template-columns和grid-template-rows用于定义网格轨道',
      'Grid布局不能与Flex布局结合使用',
      'grid-gap用于设置网格项之间的间距'
    ],
    answer: [2],
    explanation: 'Grid布局和Flex布局可以结合使用。一个Grid容器中的子元素可以是Flex容器，一个Flex容器中的子元素也可以是Grid容器。两种布局方式各有优势，经常配合使用。'
  },
  // HTML - 简单
  {
    id: 21,
    category: 'HTML',
    categoryId: 6,
    difficulty: 'easy',
    type: 'single',
    title: 'HTML5中，以下哪个标签用于定义导航链接？',
    options: ['<header>', '<nav>', '<aside>', '<section>'],
    answer: [1],
    explanation: '<nav>标签是HTML5新增的语义化标签，专门用于定义页面的主要导航链接部分。<header>定义页眉，<aside>定义侧边栏，<section>定义文档中的节。'
  },
  {
    id: 22,
    category: 'HTML',
    categoryId: 6,
    difficulty: 'easy',
    type: 'judge',
    title: 'HTML标签是大小写敏感的，<DIV>和<div>是不同的标签。',
    options: ['正确', '错误'],
    answer: [1],
    explanation: 'HTML标签是大小写不敏感的，<DIV>和<div>在浏览器中会被视为相同的标签。不过按照约定俗成的规范，通常使用小写字母来书写HTML标签。'
  },
  // Node.js - 简单
  {
    id: 23,
    category: 'Node.js',
    categoryId: 7,
    difficulty: 'easy',
    type: 'single',
    title: '以下哪个不是Node.js的核心模块？',
    options: ['http', 'fs', 'react', 'path'],
    answer: [2],
    explanation: 'Node.js的核心模块包括：http（HTTP服务器和客户端）、fs（文件系统）、path（路径处理）、events（事件）、stream（流）等。React是前端框架，不是Node.js的核心模块。'
  },
  {
    id: 24,
    category: 'Node.js',
    categoryId: 7,
    difficulty: 'easy',
    type: 'judge',
    title: 'Node.js是单线程的，所以无法处理并发请求。',
    options: ['正确', '错误'],
    answer: [1],
    explanation: '虽然Node.js是单线程的，但它使用事件循环（Event Loop）来处理并发。通过非阻塞I/O操作，Node.js可以高效地处理大量并发请求，而不需要为每个请求创建新线程。'
  },
  // 算法 - 简单
  {
    id: 25,
    category: '算法',
    categoryId: 8,
    difficulty: 'easy',
    type: 'single',
    title: '以下哪种排序算法的平均时间复杂度是O(n log n)？',
    options: ['冒泡排序', '快速排序', '插入排序', '选择排序'],
    answer: [1],
    explanation: '快速排序、归并排序、堆排序的平均时间复杂度都是O(n log n)。冒泡排序、插入排序、选择排序的平均时间复杂度都是O(n²)。'
  },
  {
    id: 26,
    category: '算法',
    categoryId: 8,
    difficulty: 'easy',
    type: 'judge',
    title: '栈是一种先进先出（FIFO）的数据结构。',
    options: ['正确', '错误'],
    answer: [1],
    explanation: '栈是一种后进先出（LIFO - Last In First Out）的数据结构，类似于堆叠盘子。队列才是先进先出（FIFO - First In First Out）的数据结构。'
  },
  // 算法 - 中等
  {
    id: 27,
    category: '算法',
    categoryId: 8,
    difficulty: 'medium',
    type: 'single',
    title: '关于二叉搜索树（BST），以下说法错误的是？',
    options: [
      '左子树上所有节点的值都小于根节点的值',
      '右子树上所有节点的值都大于根节点的值',
      '左右子树分别也是二叉搜索树',
      '二叉搜索树的查找时间复杂度一定是O(log n)'
    ],
    answer: [3],
    explanation: '二叉搜索树的查找时间复杂度在理想情况下（平衡树）是O(log n)，但在最坏情况下（退化为链表）是O(n)。为了保证O(log n)的时间复杂度，需要使用平衡二叉搜索树如AVL树或红黑树。'
  },
  {
    id: 28,
    category: '算法',
    categoryId: 8,
    difficulty: 'medium',
    type: 'multiple',
    title: '以下哪些是动态规划的典型应用场景？（多选）',
    options: ['斐波那契数列', '背包问题', '最长公共子序列', '快速排序'],
    answer: [0, 1, 2],
    explanation: '动态规划适用于具有重叠子问题和最优子结构的问题。斐波那契数列、背包问题、最长公共子序列都是动态规划的经典应用。快速排序是分治算法的典型应用。'
  },
  // 算法 - 困难
  {
    id: 29,
    category: '算法',
    categoryId: 8,
    difficulty: 'hard',
    type: 'single',
    title: '关于红黑树，以下说法错误的是？',
    options: [
      '每个节点要么是红色，要么是黑色',
      '根节点是黑色的',
      '每个叶子节点（NIL）是红色的',
      '如果一个节点是红色的，那么它的两个子节点都是黑色的'
    ],
    answer: [2],
    explanation: '红黑树的性质：1) 每个节点是红或黑；2) 根节点是黑色；3) 每个叶子节点（NIL）是黑色；4) 如果一个节点是红色，那么它的两个子节点都是黑色；5) 从任一节点到其每个叶子的所有路径都包含相同数目的黑色节点。'
  },
  // 更多题目 - JavaScript
  {
    id: 30,
    category: 'JavaScript',
    categoryId: 1,
    difficulty: 'easy',
    type: 'single',
    title: '以下哪个方法可以将字符串转换为整数？',
    options: ['parseInt()', 'parseFloat()', 'toString()', 'Number()'],
    answer: [0],
    explanation: 'parseInt()用于将字符串解析为整数。parseFloat()解析为浮点数，toString()是转为字符串，Number()可以转换为数字但会保留小数。'
  },
  {
    id: 31,
    category: 'JavaScript',
    categoryId: 1,
    difficulty: 'medium',
    type: 'single',
    title: '关于this的绑定，以下哪种绑定方式优先级最高？',
    options: ['默认绑定', '隐式绑定', '显式绑定（call/apply）', 'new绑定'],
    answer: [3],
    explanation: 'this绑定的优先级从高到低：new绑定 > 显式绑定（bind） > 显式绑定（call/apply） > 隐式绑定 > 默认绑定。'
  },
  {
    id: 32,
    category: 'JavaScript',
    categoryId: 1,
    difficulty: 'hard',
    type: 'single',
    title: '以下代码的输出结果是什么？\n\nconsole.log(typeof null);\nconsole.log(typeof undefined);\nconsole.log(null == undefined);\nconsole.log(null === undefined);',
    options: [
      '"null", "undefined", true, true',
      '"object", "undefined", true, false',
      '"null", "undefined", false, false',
      '"object", "undefined", false, true'
    ],
    answer: [1],
    explanation: '这是JavaScript的历史遗留问题：typeof null返回"object"（一个已知的bug），typeof undefined返回"undefined"。null == undefined为true（抽象相等），但null === undefined为false（严格相等）。'
  },
  // 更多题目 - TypeScript
  {
    id: 33,
    category: 'TypeScript',
    categoryId: 2,
    difficulty: 'easy',
    type: 'single',
    title: 'TypeScript中，以下哪个关键字用于定义接口？',
    options: ['type', 'interface', 'class', 'struct'],
    answer: [1],
    explanation: 'interface关键字用于定义接口。type用于定义类型别名，class用于定义类，TypeScript中没有struct关键字。'
  },
  {
    id: 34,
    category: 'TypeScript',
    categoryId: 2,
    difficulty: 'hard',
    type: 'single',
    title: '关于TypeScript中的协变和逆变，以下说法正确的是？',
    options: [
      '函数参数类型是协变的',
      '函数返回值类型是逆变的',
      '函数参数类型是双向协变的（严格模式下）',
      '在strictFunctionTypes模式下，函数参数类型是逆变的'
    ],
    answer: [3],
    explanation: '在TypeScript中，当启用strictFunctionTypes时，函数参数类型是逆变的，返回值类型是协变的。默认情况下（不启用strictFunctionTypes），函数参数类型是双向协变的。'
  },
  // 更多题目 - CSS
  {
    id: 35,
    category: 'CSS',
    categoryId: 5,
    difficulty: 'medium',
    type: 'single',
    title: '以下哪个CSS属性可以实现元素的平滑滚动？',
    options: ['scroll-behavior', 'transition', 'transform', 'animation'],
    answer: [0],
    explanation: 'scroll-behavior: smooth可以实现页面内锚点跳转的平滑滚动效果。transition用于过渡动画，transform用于变换，animation用于关键帧动画。'
  },
  // 更多题目 - Vue.js
  {
    id: 36,
    category: 'Vue.js',
    categoryId: 3,
    difficulty: 'hard',
    type: 'single',
    title: '关于Vue 3的响应式系统，以下说法错误的是？',
    options: [
      'Vue 3使用Proxy替代了Vue 2的Object.defineProperty',
      'Proxy可以检测到数组索引的变化',
      'Proxy可以检测到对象属性的添加和删除',
      'Vue 3的响应式系统不再需要使用Vue.set()方法，所以所有情况都不需要考虑响应式问题'
    ],
    answer: [3],
    explanation: '虽然Vue 3使用Proxy解决了Vue 2响应式的大部分问题，但仍有一些情况需要注意：直接替换整个响应式对象、在非响应式上下文中创建的对象等。此外，ref和reactive的使用场景也需要区分。'
  }
];

export const getQuestionById = (id: number): Question | undefined => {
  return questions.find(q => q.id === id);
};

export const getQuestionsByCategory = (categoryId: number): Question[] => {
  return questions.filter(q => q.categoryId === categoryId);
};

export const getQuestionsByDifficulty = (difficulty: 'easy' | 'medium' | 'hard'): Question[] => {
  return questions.filter(q => q.difficulty === difficulty);
};
