# 安装配置指南

本文档提供详细的项目安装和配置说明。

## 目录
- [环境要求](#环境要求)
- [安装步骤](#安装步骤)
- [配置说明](#配置说明)
- [常见问题](#常见问题)

---

## 环境要求

### 必需软件

| 软件 | 最低版本 | 推荐版本 | 说明 |
|------|---------|---------|------|
| Node.js | 16.x | 18.x 或 20.x | JavaScript 运行环境 |
| npm | 8.x | 9.x 或 10.x | 包管理器 |
| MySQL | 5.7 | 8.0 | 关系数据库 |

### 操作系统
- Windows 10/11
- macOS 10.15+
- Linux (Ubuntu 20.04+, CentOS 7+)

---

## 安装步骤

### 1. 安装 Node.js

#### Windows
1. 访问 [Node.js 官网](https://nodejs.org/)
2. 下载 LTS 版本安装包
3. 运行安装程序，保持默认选项
4. 验证安装：
```bash
node --version
npm --version
```

#### macOS
使用 Homebrew：
```bash
brew install node
```

#### Linux (Ubuntu/Debian)
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### 2. 安装 MySQL

#### Windows
1. 访问 [MySQL 官网](https://dev.mysql.com/downloads/mysql/)
2. 下载 MySQL Installer
3. 选择 "Developer Default" 安装
4. 设置 root 密码（记住此密码）

#### macOS
使用 Homebrew：
```bash
brew install mysql
brew services start mysql
mysql_secure_installation
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install mysql-server
sudo mysql_secure_installation
```

### 3. 克隆项目

```bash
git clone <your-repo-url>
cd bookstore
```

### 4. 配置数据库

#### 方式一：使用命令行

```bash
# 登录 MySQL
mysql -u root -p

# 创建数据库
CREATE DATABASE bookstore CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 退出 MySQL
exit;

# 导入数据库结构和初始数据
mysql -u root -p bookstore < backend/database.sql
```

#### 方式二：使用 MySQL Workbench

1. 打开 MySQL Workbench
2. 连接到 MySQL 服务器
3. 创建新数据库 `bookstore`
4. 在 SQL 编辑器中打开 `backend/database.sql`
5. 执行脚本

#### 验证数据库

```bash
mysql -u root -p bookstore

# 查看表
SHOW TABLES;

# 查看图书数量
SELECT COUNT(*) FROM books;

# 查看用户
SELECT username, role FROM users;
```

应该看到：
- 8 个表（users, books, categories, cart_items, orders, order_items, reviews, favorites）
- 18 本图书
- 4 个用户（包括 admin）

### 5. 配置后端

```bash
cd backend

# 安装依赖
npm install

# 创建环境变量文件
cp .env.example .env

# 使用编辑器打开 .env 文件
# Windows: notepad .env
# macOS/Linux: nano .env 或 vim .env
```

**编辑 `.env` 文件**：

```env
# 服务器配置
PORT=3000
NODE_ENV=development

# 数据库配置（根据实际情况修改）
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password  # 修改为你的 MySQL 密码
DB_NAME=bookstore

# JWT 配置
JWT_SECRET=your-secret-key-change-this-in-production  # 生产环境务必修改
JWT_EXPIRES_IN=7d
```

**启动后端**：

```bash
npm start
```

成功启动后会看到：
```
数据库连接成功
服务器运行在端口 3000
```

**验证后端**：

打开新终端窗口：
```bash
# 测试健康检查
curl http://localhost:3000/health

# 测试登录接口
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### 6. 配置前端

打开新终端窗口：

```bash
cd frontend

# 安装依赖
npm install

# 创建环境变量文件
cp .env.example .env
```

**编辑 `.env` 文件**：

```env
# API 基础 URL
VITE_API_BASE_URL=http://localhost:3000
```

**启动前端**：

```bash
npm run dev
```

成功启动后会看到：
```
VITE v8.0.8  ready in XXX ms

➜  Local:   http://localhost:5173/
```

### 7. 访问应用

在浏览器中打开 http://localhost:5173

使用默认账号登录：
- **管理员**：用户名 `admin`，密码 `admin123`
- **普通用户**：用户名 `luo`，密码 `admin123`

---

## 配置说明

### 后端环境变量详解

```env
# 服务器端口，默认 3000
PORT=3000

# 运行环境：development 或 production
NODE_ENV=development

# 数据库主机地址
DB_HOST=localhost

# 数据库端口，MySQL 默认 3306
DB_PORT=3306

# 数据库用户名
DB_USER=root

# 数据库密码
DB_PASSWORD=your_password

# 数据库名称
DB_NAME=bookstore

# JWT 密钥（用于生成和验证 Token）
# 生产环境必须修改为强密码
JWT_SECRET=your-secret-key-at-least-32-characters-long

# Token 过期时间（支持格式：7d, 24h, 60m）
JWT_EXPIRES_IN=7d
```

### 前端环境变量详解

```env
# API 基础 URL
# 开发环境使用 localhost
VITE_API_BASE_URL=http://localhost:3000

# 生产环境使用实际域名
# VITE_API_BASE_URL=https://api.yourdomain.com
```

### 端口配置

| 服务 | 默认端口 | 可修改 | 说明 |
|------|---------|--------|------|
| 后端 API | 3000 | ✅ 是 | 修改 `backend/.env` 中的 `PORT` |
| 前端开发服务器 | 5173 | ✅ 是 | 修改 `frontend/vite.config.ts` |
| MySQL 数据库 | 3306 | ❌ 否 | MySQL 默认端口 |

**修改端口注意事项**：
1. 如果修改后端端口，需要同步修改前端 `.env` 中的 `VITE_API_BASE_URL`
2. 修改端口后需要重启服务

---

## 常见问题

### Q1: npm install 失败怎么办？

**问题**：网络问题导致依赖安装失败

**解决方案**：
```bash
# 切换到淘宝镜像
npm config set registry https://registry.npmmirror.com

# 重新安装
npm install

# 如果还是失败，清除缓存后重试
npm cache clean --force
npm install
```

### Q2: MySQL 连接失败

**错误信息**：`ER_ACCESS_DENIED_ERROR: Access denied for user 'root'@'localhost'`

**解决方案**：
1. 检查 `.env` 文件中的 `DB_PASSWORD` 是否正确
2. 确认 MySQL 服务是否启动
3. 尝试在命令行登录 MySQL 验证密码

```bash
# Windows
net start MySQL80

# macOS
brew services start mysql

# Linux
sudo systemctl start mysql
```

### Q3: 端口被占用

**错误信息**：`Error: listen EADDRINUSE: address already in use :::3000`

**解决方案**：

#### Windows
```bash
# 查找占用 3000 端口的进程
netstat -ano | findstr :3000

# 结束进程（PID 是上一步查到的进程 ID）
taskkill /PID <PID> /F
```

#### macOS/Linux
```bash
# 查找占用 3000 端口的进程
lsof -i :3000

# 结束进程
kill -9 <PID>
```

或者修改端口：
```bash
# 修改 backend/.env
PORT=3001
```

### Q4: 前端无法连接后端

**问题**：浏览器控制台显示 `ERR_CONNECTION_REFUSED` 或 `Network Error`

**检查清单**：
1. ✅ 后端服务是否启动（访问 http://localhost:3000/health）
2. ✅ 前端 `.env` 中的 `VITE_API_BASE_URL` 是否正确
3. ✅ 浏览器是否有代理或 VPN 干扰
4. ✅ 防火墙是否阻止了连接

### Q5: 登录后显示未授权

**问题**：登录成功但立即提示"未授权"或跳转回登录页

**可能原因**：
1. Token 存储失败
2. 响应数据格式解析错误

**解决方案**：
```javascript
// 检查浏览器控制台的 localStorage
localStorage.getItem('token')
localStorage.getItem('user')

// 如果为 null 或 undefined，说明存储失败
// 检查前端代码是否正确访问 response.data
```

### Q6: 数据库表不存在

**错误信息**：`ER_NO_SUCH_TABLE: Table 'bookstore.users' doesn't exist`

**解决方案**：
```bash
# 重新导入数据库
mysql -u root -p bookstore < backend/database.sql

# 验证表是否创建
mysql -u root -p bookstore -e "SHOW TABLES;"
```

### Q7: 前端页面空白

**可能原因**：
1. JavaScript 错误
2. 依赖安装不完整
3. Node 版本不兼容

**解决方案**：
1. 打开浏览器开发者工具（F12）查看控制台错误
2. 重新安装依赖：
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```
3. 检查 Node.js 版本：
```bash
node --version  # 应该是 16.x 或更高
```

### Q8: 图片无法显示

**问题**：图书封面图片显示为损坏图标

**原因**：图片 URL 失效或网络问题

**解决方案**：
1. 这是正常现象，数据库中使用的是外部图片链接
2. 生产环境应该上传图片到自己的服务器或 CDN
3. 开发环境可以暂时忽略或替换为本地图片

---

## 开发工具推荐

### 代码编辑器
- **VS Code**（推荐）
  - 插件：ESLint, Prettier, Vetur/Volar
- WebStorm
- Sublime Text

### 数据库管理工具
- **MySQL Workbench**（官方工具）
- DBeaver（跨平台）
- Navicat（商业软件）
- phpMyAdmin（Web 界面）

### API 测试工具
- **Postman**（推荐）
- Insomnia
- curl（命令行）

### 浏览器开发者工具
- Chrome DevTools（推荐）
- Firefox Developer Tools

---

## 下一步

安装完成后，你可以：

1. 📖 阅读 [API 文档](API.md) 了解接口详情
2. 🐛 查看 [问题修复记录](FIXES.md) 了解常见问题
3. 🚀 开始开发新功能
4. 🧪 编写测试用例
5. 📦 准备生产环境部署

---

## 获取帮助

如果遇到问题：
1. 查看本文档的常见问题部分
2. 查看 [FIXES.md](FIXES.md) 文档
3. 搜索项目 Issues
4. 提交新的 Issue

---

最后更新：2026-07-02
