# 在线书店系统

一个功能完整的全栈在线书店网站，包含用户端和管理端功能。

## 技术栈

### 后端
- **Node.js** + Express.js
- **MySQL** 数据库
- **JWT** 身份认证
- **bcryptjs** 密码加密

### 前端
- **React 18** + TypeScript
- **Vite** 构建工具
- **Ant Design** UI 组件库
- **React Router** 路由管理
- **Axios** HTTP 客户端

## 功能特性

### 用户端功能
- ✅ 用户注册/登录
- ✅ 图书浏览、搜索、分类筛选
- ✅ 图书详情查看
- ✅ 购物车管理
- ✅ 订单创建和管理
- ✅ 个人信息管理
- ✅ 收藏功能
- ✅ 图书评价

### 管理端功能
- ✅ 图书管理（增删改查）
- ✅ 分类管理
- ✅ 订单管理（查看、状态更新）
- ✅ 用户管理（查看、启用/禁用）
- ✅ 数据统计仪表盘

## 项目结构

```
bookstore/
├── backend/                 # 后端项目
│   ├── src/
│   │   ├── config/         # 配置文件（数据库）
│   │   ├── controllers/    # 控制器
│   │   ├── middleware/     # 中间件（认证、权限）
│   │   ├── routes/         # 路由
│   │   └── index.js        # 入口文件
│   ├── database.sql        # 数据库脚本
│   ├── .env.example        # 环境变量示例
│   └── package.json
│
├── frontend/               # 前端项目
│   ├── src/
│   │   ├── components/    # 公共组件
│   │   ├── pages/         # 页面组件
│   │   ├── services/      # API 服务
│   │   ├── types/         # TypeScript 类型
│   │   ├── utils/         # 工具函数
│   │   └── App.tsx        # 应用入口
│   ├── .env.example       # 环境变量示例
│   └── package.json
│
├── docs/                   # 项目文档
│   ├── SETUP.md           # 安装配置指南
│   ├── FIXES.md           # 问题修复记录
│   └── API.md             # API 接口文档
│
└── README.md              # 项目说明
```

## 快速开始

### 前置要求
- Node.js 16+
- MySQL 5.7+
- npm 或 yarn

### 1. 克隆项目

```bash
git clone <your-repo-url>
cd bookstore
```

### 2. 数据库配置

创建数据库并导入数据：

```bash
mysql -u root -p < backend/database.sql
```

### 3. 后端配置

```bash
cd backend

# 安装依赖
npm install

# 复制环境变量配置
cp .env.example .env

# 修改 .env 文件中的数据库配置
# DB_HOST=localhost
# DB_PORT=3306
# DB_USER=root
# DB_PASSWORD=your_password
# DB_NAME=bookstore

# 启动后端服务
npm start
```

后端服务将运行在 http://localhost:3000

### 4. 前端配置

```bash
cd frontend

# 安装依赖
npm install

# 复制环境变量配置
cp .env.example .env

# 修改 .env 文件（可选，默认值已正确）
# VITE_API_BASE_URL=http://localhost:3000

# 启动前端开发服务器
npm run dev
```

前端应用将运行在 http://localhost:5173

## 默认账号

### 管理员账号
- **用户名**：admin
- **密码**：admin123
- **权限**：完整的管理员权限

### 测试用户
- **用户名**：luo
- **密码**：admin123
- **权限**：普通用户权限

或通过注册页面创建新用户。

## API 接口

### 用户相关
- `POST /api/users/register` - 用户注册
- `POST /api/users/login` - 用户登录
- `GET /api/users/profile` - 获取当前用户信息
- `PUT /api/users/profile` - 更新用户信息
- `PUT /api/users/password` - 修改密码

### 图书相关
- `GET /api/books` - 获取图书列表
- `GET /api/books/:id` - 获取图书详情
- `POST /api/books` - 创建图书（管理员）
- `PUT /api/books/:id` - 更新图书（管理员）
- `DELETE /api/books/:id` - 删除图书（管理员）
- `GET /api/books/categories/list` - 获取分类列表

### 购物车相关
- `GET /api/cart` - 获取购物车
- `POST /api/cart` - 添加到购物车
- `PUT /api/cart/:id` - 更新购物车项
- `DELETE /api/cart/:id` - 删除购物车项

### 订单相关
- `GET /api/orders/my` - 获取用户订单列表
- `GET /api/orders/:id` - 获取订单详情
- `POST /api/orders` - 创建订单
- `PUT /api/orders/:id/cancel` - 取消订单
- `PUT /api/orders/:id/status` - 更新订单状态（管理员）

详细的 API 文档请查看 [docs/API.md](docs/API.md)

## 开发说明

### 数据库表结构
- `users` - 用户表
- `books` - 图书表
- `categories` - 分类表
- `cart_items` - 购物车表
- `orders` - 订单表
- `order_items` - 订单项表
- `reviews` - 评论表
- `favorites` - 收藏表

### 身份认证
系统使用 JWT Token 进行身份认证：
- Token 存储在 localStorage
- 请求时自动在 Header 中添加 Authorization
- Token 过期时自动跳转到登录页

### 权限控制
- **普通用户**：可以浏览图书、管理购物车、创建订单、收藏、评价
- **管理员**：拥有所有权限，可以管理图书、分类、订单和用户

## 生产部署注意事项

1. 修改 `.env` 文件中的 `JWT_SECRET` 为强密码
2. 配置生产环境数据库连接
3. 修改后端 CORS 配置，限制允许的前端域名
4. 使用 PM2 或其他进程管理工具管理 Node.js 进程
5. 配置 Nginx 反向代理
6. 启用 HTTPS

## 常见问题

遇到问题？请查看 [docs/FIXES.md](docs/FIXES.md) 了解常见问题的解决方案。

## 开发者

- 吴昕阳

## License

MIT License
