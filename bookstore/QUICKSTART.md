# 快速开始指南

5 分钟快速启动在线书店系统！

## 前置检查

确保你已安装：
- ✅ Node.js 16+ (`node --version`)
- ✅ MySQL 5.7+ (`mysql --version`)
- ✅ npm 或 yarn

## 步骤 1：克隆项目

```bash
git clone <your-repo-url>
cd bookstore
```

## 步骤 2：配置数据库

```bash
# 登录 MySQL
mysql -u root -p

# 执行以下命令
CREATE DATABASE bookstore CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
exit;

# 导入数据
mysql -u root -p bookstore < backend/database.sql
```

## 步骤 3：配置后端

```bash
cd backend

# 安装依赖
npm install

# 复制配置文件
cp .env.example .env

# 编辑 .env，修改数据库密码
# DB_PASSWORD=你的MySQL密码
```

## 步骤 4：启动后端

```bash
npm start
```

看到以下信息表示成功：
```
数据库连接成功
服务器运行在端口 3000
```

## 步骤 5：配置前端（新终端）

```bash
cd frontend

# 安装依赖
npm install

# 复制配置文件（可选，默认值已正确）
cp .env.example .env
```

## 步骤 6：启动前端

```bash
npm run dev
```

## 步骤 7：访问应用

打开浏览器访问：http://localhost:5173

### 默认账号

**管理员：**
- 用户名：`admin`
- 密码：`admin123`

**普通用户：**
- 用户名：`luo`
- 密码：`admin123`

## 常见问题快速解决

### 问题 1：MySQL 连接失败
```bash
# 检查 .env 文件中的密码是否正确
cat backend/.env | grep DB_PASSWORD
```

### 问题 2：端口被占用
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :3000
kill -9 <PID>
```

### 问题 3：npm install 失败
```bash
# 使用国内镜像
npm config set registry https://registry.npmmirror.com
npm install
```

## 项目结构

```
bookstore/
├── backend/          # 后端（端口 3000）
├── frontend/         # 前端（端口 5173）
└── docs/             # 文档
```

## 更多信息

- 📖 详细安装指南：[docs/SETUP.md](docs/SETUP.md)
- 🔧 常见问题：[docs/FIXES.md](docs/FIXES.md)
- 📡 API 文档：[docs/API.md](docs/API.md)
- 📁 项目结构：[docs/STRUCTURE.md](docs/STRUCTURE.md)

## 下一步

- 浏览图书列表
- 测试购物车功能
- 体验订单流程
- 尝试管理后台（使用 admin 账号）

---

祝你使用愉快！如有问题请查看文档或提交 Issue。
