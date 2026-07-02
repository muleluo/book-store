# 问题修复记录

本文档记录了项目开发过程中遇到的问题及其解决方案。

## 目录
- [登录认证问题](#登录认证问题)
- [API 端口配置问题](#api-端口配置问题)
- [API 路径不匹配问题](#api-路径不匹配问题)
- [响应数据格式问题](#响应数据格式问题)
- [分类接口路径问题](#分类接口路径问题)

---

## 登录认证问题

### 问题描述
用户使用正确的用户名和密码登录时，后端返回"用户名或密码错误"。

### 原因分析
数据库中存储的密码哈希与实际密码不匹配。原始数据的密码哈希使用了不同的加密轮数（11 轮），导致 bcrypt 验证失败。

### 解决方案

1. 重新生成正确的密码哈希（使用 10 轮加密，与后端代码一致）：
```javascript
const bcrypt = require('bcryptjs');
const hash = await bcrypt.hash('admin123', 10);
```

2. 更新数据库中的密码：
```sql
UPDATE users SET password = '$2b$10$...' WHERE username = 'admin';
```

### 验证方法
```bash
# 测试登录接口
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

---

## API 端口配置问题

### 问题描述
前端无法连接到后端 API，浏览器控制台显示 `ERR_CONNECTION_REFUSED`，请求的端口是 5156。

### 原因分析
前端配置文件中的 API 端口配置错误：
- 前端 `.env` 文件配置：`VITE_API_BASE_URL=http://localhost:5156`
- 后端实际运行端口：`3000`

### 解决方案

1. **修改前端环境变量配置** (`frontend/.env`)：
```env
VITE_API_BASE_URL=http://localhost:3000
```

2. **修改默认端口配置** (`frontend/src/utils/api.ts`)：
```typescript
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  // 之前是 'http://localhost:5156'
  timeout: 10000,
});
```

3. **修复硬编码的 URL** (`frontend/src/components/UserLayout.tsx`)：
```typescript
// 之前：硬编码的 URL
const response = await fetch('http://localhost:5156/api/category');

// 修复后：使用环境变量
const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
const response = await fetch(`${baseURL}/api/books/categories/list`);
```

### 注意事项
- 修改 `.env` 文件后需要重启前端开发服务器
- 生产环境需要配置正确的 API 域名

---

## API 路径不匹配问题

### 问题描述
前端请求 API 时返回 404 错误，路径不存在。

### 原因分析
前端 API 路径使用单数形式，后端路由使用复数形式：
- 前端请求：`/api/user/login`, `/api/book`, `/api/order`
- 后端路由：`/api/users`, `/api/books`, `/api/orders`

### 解决方案

修改前端 API 服务文件 (`frontend/src/services/api.ts`)，统一使用复数形式：

```typescript
// 用户相关 - 修改前
export const userService = {
  login: (data) => api.post('/api/user/login', data),  // ❌ 错误
  // ...
};

// 用户相关 - 修改后
export const userService = {
  login: (data) => api.post('/api/users/login', data),  // ✅ 正确
  // ...
};

// 同样修复：
// - /api/book → /api/books
// - /api/order → /api/orders
// - /api/review → /api/reviews
// - /api/favorite → /api/favorites
// - /api/category → /api/books/categories
```

### 修改清单
- ✅ 用户接口：`/api/user/*` → `/api/users/*`
- ✅ 图书接口：`/api/book/*` → `/api/books/*`
- ✅ 订单接口：`/api/order/*` → `/api/orders/*`
- ✅ 评论接口：`/api/review/*` → `/api/reviews/*`
- ✅ 收藏接口：`/api/favorite/*` → `/api/favorites/*`
- ✅ 分类接口：`/api/category/*` → `/api/books/categories/*`

---

## 响应数据格式问题

### 问题描述
登录成功后立即显示登录失败，或页面无法正确显示数据。

### 原因分析
后端返回的数据格式为 `{ success, message, data: {...} }`，但前端代码直接访问 `response.token` 而不是 `response.data.token`。

这是因为项目最初为 .NET 后端设计，后端返回格式不同。

### 后端实际返回格式
```json
{
  "success": true,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJI...",
    "user": {
      "id": 1,
      "username": "admin",
      "email": "admin@bookstore.com",
      "role": "admin"
    }
  }
}
```

### 解决方案

前端代码需要访问 `response.data` 来获取实际数据：

#### 1. 登录页面 (`Login.tsx`)
```typescript
// 修改前 ❌
const response = await userService.login(values);
localStorage.setItem('token', response.token);  // undefined
localStorage.setItem('user', JSON.stringify(response.user));  // undefined

// 修改后 ✅
const response = await userService.login(values);
const { token, user } = response.data;
localStorage.setItem('token', token);
localStorage.setItem('user', JSON.stringify(user));
```

#### 2. 购物车页面 (`Cart.tsx`)
```typescript
// 修改前 ❌
const response = await cartService.getCart();
setCartItems(response.items || []);  // undefined

// 修改后 ✅
const response = await cartService.getCart();
setCartItems(response.data.items || []);
```

#### 3. 图书详情页面 (`BookDetail.tsx`)
```typescript
// 修改前 ❌
const response = await bookService.getBookById(Number(id));
setBook(response);  // { success, message, data }

// 修改后 ✅
const response = await bookService.getBookById(Number(id));
setBook(response.data);  // 实际的图书对象
```

### 修改的文件清单

**用户功能页面：**
- ✅ `Login.tsx` - 登录数据解析
- ✅ `Profile.tsx` - 用户信息数据解析
- ✅ `Cart.tsx` - 购物车数据解析
- ✅ `CreateOrder.tsx` - 创建订单数据解析
- ✅ `BookDetail.tsx` - 图书详情、评论、推荐、收藏数据解析

**管理后台页面：**
- ✅ `admin/Dashboard.tsx` - 统计数据解析
- ✅ `admin/Users.tsx` - 用户列表数据解析

**已经正确的页面（无需修改）：**
- ✅ `Home.tsx` - 已正确使用 `response.data`
- ✅ `Orders.tsx` - 已正确使用 `response.data`
- ✅ `OrderDetail.tsx` - 已正确使用 `response.data`
- ✅ `Favorites.tsx` - 已正确使用 `response.data`

---

## 分类接口路径问题

### 问题描述
前端无法获取图书分类列表，控制台显示 404 错误。

### 原因分析
前端请求的路径 `/api/category` 不存在，实际路径是 `/api/books/categories/list`。

### 解决方案

1. **修改 UserLayout.tsx** 中的硬编码 URL：
```typescript
// 修改前 ❌
const response = await fetch('http://localhost:5156/api/category');

// 修改后 ✅
const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
const response = await fetch(`${baseURL}/api/books/categories/list`);
```

2. **确认 API 服务层路径正确**：
```typescript
// services/api.ts
export const bookService = {
  getCategories: () => api.get('/api/books/categories/list'),  // ✅ 正确
};
```

---

## 项目顺利运行的关键要点

### 1. 环境配置

#### 后端 `.env` 配置要点
```env
# 数据库配置必须正确
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_actual_password  # 必须与 MySQL 密码一致
DB_NAME=bookstore

# JWT 密钥（生产环境必须修改）
JWT_SECRET=your-strong-secret-key
JWT_EXPIRES_IN=7d
```

#### 前端 `.env` 配置要点
```env
# API 基础 URL（开发环境）
VITE_API_BASE_URL=http://localhost:3000

# 生产环境需要改为实际域名
# VITE_API_BASE_URL=https://api.yourdomain.com
```

### 2. 数据库初始化

确保执行以下步骤：
```bash
# 1. 创建数据库并导入结构
mysql -u root -p < backend/database.sql

# 2. 验证表是否创建成功
mysql -u root -p bookstore -e "SHOW TABLES;"

# 3. 验证初始数据
mysql -u root -p bookstore -e "SELECT COUNT(*) FROM books;"
mysql -u root -p bookstore -e "SELECT username, role FROM users;"
```

### 3. 依赖安装

```bash
# 后端依赖
cd backend
npm install

# 前端依赖
cd frontend
npm install
```

### 4. 启动顺序

**正确的启动顺序：**
1. 先启动 MySQL 数据库
2. 再启动后端服务（端口 3000）
3. 最后启动前端开发服务器（端口 5173）

```bash
# 终端 1：启动后端
cd backend
npm start

# 终端 2：启动前端
cd frontend
npm run dev
```

### 5. 验证运行状态

#### 后端验证
```bash
# 测试后端健康检查
curl http://localhost:3000/health

# 测试图书列表接口
curl http://localhost:3000/api/books

# 测试登录接口
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

#### 前端验证
- 访问 http://localhost:5173
- 检查浏览器控制台是否有错误
- 测试登录功能

### 6. 常见错误及解决方案

#### 错误：`ECONNREFUSED`
**原因**：后端未启动或端口配置错误  
**解决**：检查后端是否运行在 3000 端口，检查前端 `.env` 配置

#### 错误：`ER_ACCESS_DENIED_ERROR`
**原因**：数据库密码错误  
**解决**：修改 `backend/.env` 中的 `DB_PASSWORD`

#### 错误：`Unknown database 'bookstore'`
**原因**：数据库未创建  
**解决**：执行 `mysql -u root -p < backend/database.sql`

#### 错误：404 Not Found（API 请求）
**原因**：API 路径不正确  
**解决**：确认使用复数形式的路径（/api/users, /api/books）

#### 错误：登录成功后立即失败
**原因**：响应数据格式解析错误  
**解决**：确认前端代码访问 `response.data.token` 而不是 `response.token`

### 7. 生产环境部署检查清单

- [ ] 修改 JWT_SECRET 为强密码
- [ ] 配置生产环境数据库
- [ ] 限制 CORS 允许的域名
- [ ] 构建前端生产版本 (`npm run build`)
- [ ] 配置 Nginx 反向代理
- [ ] 启用 HTTPS
- [ ] 配置进程管理（PM2）
- [ ] 设置日志记录
- [ ] 配置自动备份

---

## 最后更新

本文档最后更新时间：2026-07-02

如有其他问题，请查看项目 Issues 或提交新的 Issue。
