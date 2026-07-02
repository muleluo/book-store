# 项目结构说明

本文档详细说明项目的目录结构和文件组织。

## 项目根目录

```
bookstore/
├── backend/              # 后端项目（Node.js + Express）
├── frontend/             # 前端项目（React + TypeScript）
├── docs/                 # 项目文档
├── README.md             # 项目说明
├── CONTRIBUTING.md       # 贡献指南
├── LICENSE               # 开源许可证
└── .gitignore           # Git 忽略文件配置
```

## 后端目录结构

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # 数据库连接配置
│   ├── controllers/
│   │   ├── userController.js    # 用户业务逻辑
│   │   ├── bookController.js    # 图书业务逻辑
│   │   ├── cartController.js    # 购物车业务逻辑
│   │   ├── orderController.js   # 订单业务逻辑
│   │   ├── reviewController.js  # 评论业务逻辑
│   │   └── favoriteController.js # 收藏业务逻辑
│   ├── middleware/
│   │   └── auth.js              # JWT 认证和权限中间件
│   ├── routes/
│   │   ├── userRoutes.js        # 用户路由
│   │   ├── bookRoutes.js        # 图书路由
│   │   ├── cartRoutes.js        # 购物车路由
│   │   ├── orderRoutes.js       # 订单路由
│   │   ├── reviewRoutes.js      # 评论路由
│   │   └── favoriteRoutes.js    # 收藏路由
│   └── index.js                 # 应用入口文件
├── database.sql                 # 数据库初始化脚本
├── .env                         # 环境变量（不提交到 Git）
├── .env.example                 # 环境变量示例
├── package.json                 # 项目依赖配置
└── README.md                    # 后端说明文档
```

### 后端核心文件说明

#### src/index.js
- Express 应用入口
- 配置中间件（CORS、JSON 解析）
- 注册路由
- 错误处理
- 启动服务器

#### src/config/database.js
- MySQL 连接池配置
- 数据库连接测试

#### src/middleware/auth.js
- `authenticateToken`: JWT Token 验证中间件
- `requireAdmin`: 管理员权限验证中间件

#### src/controllers/*.js
- 处理业务逻辑
- 调用数据库操作
- 返回响应数据

#### src/routes/*.js
- 定义 API 路由
- 绑定控制器方法
- 应用中间件

## 前端目录结构

```
frontend/
├── public/                      # 静态资源
├── src/
│   ├── components/              # 公共组件
│   │   ├── AdminLayout.tsx      # 管理后台布局
│   │   ├── UserLayout.tsx       # 用户端布局
│   │   └── TransitionScreen.css # 过渡动画样式
│   ├── pages/                   # 页面组件
│   │   ├── admin/               # 管理后台页面
│   │   │   ├── Dashboard.tsx    # 数据统计仪表盘
│   │   │   ├── Books.tsx        # 图书管理
│   │   │   ├── Categories.tsx   # 分类管理
│   │   │   ├── Orders.tsx       # 订单管理
│   │   │   └── Users.tsx        # 用户管理
│   │   ├── Home.tsx             # 首页（图书列表）
│   │   ├── Login.tsx            # 登录页
│   │   ├── Register.tsx         # 注册页
│   │   ├── BookDetail.tsx       # 图书详情
│   │   ├── Cart.tsx             # 购物车
│   │   ├── CreateOrder.tsx      # 创建订单
│   │   ├── Orders.tsx           # 我的订单
│   │   ├── OrderDetail.tsx      # 订单详情
│   │   ├── Profile.tsx          # 个人信息
│   │   ├── Favorites.tsx        # 我的收藏
│   │   └── Search.tsx           # 搜索页
│   ├── services/
│   │   └── api.ts               # API 服务封装
│   ├── types/
│   │   └── index.ts             # TypeScript 类型定义
│   ├── utils/
│   │   ├── api.ts               # Axios 实例配置
│   │   └── transition.ts        # 页面过渡动画工具
│   ├── styles/
│   │   ├── modern-header.css    # 现代化头部样式
│   │   └── ...
│   ├── App.tsx                  # 应用根组件
│   ├── main.tsx                 # 应用入口
│   └── index.css                # 全局样式
├── .env                         # 环境变量（不提交到 Git）
├── .env.example                 # 环境变量示例
├── index.html                   # HTML 模板
├── package.json                 # 项目依赖配置
├── tsconfig.json                # TypeScript 配置
├── vite.config.ts               # Vite 配置
└── README.md                    # 前端说明文档
```

### 前端核心文件说明

#### src/App.tsx
- 路由配置
- 页面组件映射

#### src/services/api.ts
- 封装所有 API 调用
- 统一的服务接口
- 分模块组织（用户、图书、购物车等）

#### src/utils/api.ts
- Axios 实例配置
- 请求拦截器（添加 Token）
- 响应拦截器（统一处理错误）

#### src/types/index.ts
- TypeScript 接口定义
- 类型声明

#### src/components/
- 可复用的 UI 组件
- 布局组件（AdminLayout、UserLayout）

#### src/pages/
- 页面级组件
- 每个页面对应一个路由

## 文档目录结构

```
docs/
├── API.md               # API 接口文档
├── SETUP.md             # 安装配置指南
└── FIXES.md             # 问题修复记录
```

## 数据库结构

数据库共 8 个表：

1. **users** - 用户表
   - 用户基本信息
   - 角色（admin/user）
   - 账号状态

2. **books** - 图书表
   - 图书基本信息
   - 价格、库存
   - 销量统计

3. **categories** - 分类表
   - 分类名称和描述
   - 排序字段

4. **cart_items** - 购物车表
   - 用户购物车项
   - 关联用户和图书

5. **orders** - 订单表
   - 订单基本信息
   - 收货信息
   - 订单状态

6. **order_items** - 订单项表
   - 订单详细内容
   - 关联订单和图书

7. **reviews** - 评论表
   - 用户评价
   - 评分

8. **favorites** - 收藏表
   - 用户收藏的图书

## 配置文件说明

### .env（环境变量）
- 数据库连接信息
- JWT 密钥
- 服务器配置
- **不提交到 Git**

### .env.example（环境变量示例）
- 环境变量模板
- 提交到 Git 供参考

### .gitignore
- 忽略 node_modules
- 忽略 .env 文件
- 忽略 IDE 配置
- 忽略构建输出

### package.json
- 项目依赖管理
- 脚本命令定义
- 项目元信息

## 依赖说明

### 后端主要依赖
- `express` - Web 框架
- `mysql2` - MySQL 客户端
- `bcryptjs` - 密码加密
- `jsonwebtoken` - JWT Token
- `cors` - 跨域支持
- `dotenv` - 环境变量

### 前端主要依赖
- `react` - UI 框架
- `react-router-dom` - 路由管理
- `antd` - UI 组件库
- `axios` - HTTP 客户端
- `vite` - 构建工具
- `typescript` - 类型系统

## 开发规范

### 代码组织
- 按功能模块组织文件
- 相关文件放在同一目录
- 使用清晰的命名

### 命名规范
- 文件名：小驼峰（camelCase）或短横线（kebab-case）
- 组件名：大驼峰（PascalCase）
- 变量名：小驼峰（camelCase）
- 常量名：全大写下划线（UPPER_SNAKE_CASE）

### 注释规范
- 复杂逻辑必须添加注释
- 函数添加功能说明
- 重要变量添加说明

## 版本控制

### 分支策略
- `main` - 主分支，稳定版本
- `develop` - 开发分支
- `feature/*` - 功能分支
- `fix/*` - 修复分支

### 提交规范
遵循语义化提交（Semantic Commit）：
- feat: 新功能
- fix: 修复
- docs: 文档
- style: 格式
- refactor: 重构
- test: 测试
- chore: 构建/工具

---

最后更新：2026-07-02
