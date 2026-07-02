# API 接口文档

本文档详细说明了在线书店系统的所有 API 接口。

## 基础信息

- **Base URL**: `http://localhost:3000`
- **数据格式**: JSON
- **字符编码**: UTF-8
- **认证方式**: JWT Bearer Token

## 通用说明

### 请求头

```http
Content-Type: application/json
Authorization: Bearer <token>  # 需要认证的接口
```

### 响应格式

所有接口统一返回格式：

```json
{
  "success": true,           // 操作是否成功
  "message": "操作成功",      // 提示信息
  "data": {                   // 实际数据
    // ...
  }
}
```

### 错误响应

```json
{
  "success": false,
  "message": "错误信息",
  "error": "详细错误描述"  // 仅开发环境返回
}
```

### 状态码

| 状态码 | 说明 |
|-------|------|
| 200 | 成功 |
| 201 | 创建成功 |
| 400 | 请求参数错误 |
| 401 | 未授权（Token 无效或过期）|
| 403 | 禁止访问（权限不足）|
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 用户相关接口

### 用户注册

```http
POST /api/users/register
```

**请求体**：
```json
{
  "username": "testuser",      // 必填，至少3个字符
  "password": "password123",   // 必填，至少6个字符
  "email": "test@example.com", // 必填，有效的邮箱格式
  "phone": "13800138000",      // 可选
  "real_name": "张三"          // 可选
}
```

**响应**：
```json
{
  "success": true,
  "message": "注册成功",
  "data": {
    "id": 5,
    "username": "testuser",
    "email": "test@example.com"
  }
}
```

---

### 用户登录

```http
POST /api/users/login
```

**请求体**：
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**响应**：
```json
{
  "success": true,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "admin",
      "email": "admin@bookstore.com",
      "role": "admin"  // admin 或 user
    }
  }
}
```

---

### 获取当前用户信息

```http
GET /api/users/profile
```

**请求头**：需要 Authorization Token

**响应**：
```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "admin",
    "email": "admin@bookstore.com",
    "phone": "13800138000",
    "real_name": "管理员",
    "address": "北京市朝阳区",
    "role": "admin",
    "created_at": "2026-04-19T12:15:35.000Z"
  }
}
```

---

### 更新用户信息

```http
PUT /api/users/profile
```

**请求头**：需要 Authorization Token

**请求体**：
```json
{
  "email": "newemail@example.com",
  "phone": "13900139000",
  "real_name": "新名字",
  "address": "新地址"
}
```

**响应**：
```json
{
  "success": true,
  "message": "更新成功"
}
```

---

### 修改密码

```http
PUT /api/users/password
```

**请求头**：需要 Authorization Token

**请求体**：
```json
{
  "oldPassword": "old_password",
  "newPassword": "new_password"
}
```

**响应**：
```json
{
  "success": true,
  "message": "密码修改成功"
}
```

---

### 获取所有用户（管理员）

```http
GET /api/users?page=1&limit=10&keyword=admin
```

**请求头**：需要 Authorization Token（管理员）

**查询参数**：
- `page` - 页码，默认 1
- `limit` - 每页数量，默认 10
- `keyword` - 搜索关键词（用户名、邮箱、真实姓名）

**响应**：
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": 1,
        "username": "admin",
        "email": "admin@bookstore.com",
        "phone": "13800138000",
        "real_name": "管理员",
        "role": "admin",
        "status": 1,
        "created_at": "2026-04-19T12:15:35.000Z"
      }
    ],
    "total": 4,
    "page": 1,
    "limit": 10
  }
}
```

---

### 更新用户状态（管理员）

```http
PUT /api/users/:id/status
```

**请求头**：需要 Authorization Token（管理员）

**请求体**：
```json
{
  "status": 0  // 0=禁用，1=启用
}
```

**响应**：
```json
{
  "success": true,
  "message": "状态更新成功"
}
```

---

## 图书相关接口

### 获取图书列表

```http
GET /api/books?page=1&limit=12&keyword=龙珠&category_id=2&sort=created_at&order=DESC
```

**查询参数**：
- `page` - 页码，默认 1
- `limit` - 每页数量，默认 12
- `keyword` - 搜索关键词（书名、作者）
- `category_id` - 分类 ID
- `sort` - 排序字段：`created_at`, `price`, `sales`
- `order` - 排序方向：`ASC`, `DESC`

**响应**：
```json
{
  "success": true,
  "data": {
    "books": [
      {
        "id": 1,
        "title": "龙珠",
        "author": "鸟山明",
        "publisher": "集英社",
        "isbn": null,
        "category_id": 2,
        "price": "29.90",
        "stock": 100,
        "cover_image": "https://...",
        "description": "讲述了孙悟空和伙伴们寻找龙珠的冒险故事",
        "publish_date": null,
        "pages": null,
        "status": 1,
        "sales": 0,
        "created_at": "2026-04-19T12:30:24.000Z",
        "updated_at": "2026-04-19T16:51:50.000Z",
        "category_name": "热血"
      }
    ],
    "total": 18,
    "page": 1,
    "limit": 12
  }
}
```

---

### 获取图书详情

```http
GET /api/books/:id
```

**响应**：
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "龙珠",
    "author": "鸟山明",
    "publisher": "集英社",
    "isbn": null,
    "category_id": 2,
    "price": "29.90",
    "stock": 100,
    "cover_image": "https://...",
    "description": "讲述了孙悟空和伙伴们寻找龙珠的冒险故事",
    "publish_date": null,
    "pages": null,
    "status": 1,
    "sales": 0,
    "created_at": "2026-04-19T12:30:24.000Z",
    "updated_at": "2026-04-19T16:51:50.000Z",
    "category_name": "热血"
  }
}
```

---

### 获取推荐图书

```http
GET /api/books/recommended?book_id=1&limit=4
```

**查询参数**：
- `book_id` - 当前图书 ID（用于推荐相似图书）
- `limit` - 返回数量，默认 4

**响应**：
```json
{
  "success": true,
  "data": [
    {
      "id": 2,
      "title": "海贼王",
      "author": "尾田荣一郎",
      "price": "32.90",
      "cover_image": "https://...",
      "category_name": "热血"
    }
  ]
}
```

---

### 创建图书（管理员）

```http
POST /api/books
```

**请求头**：需要 Authorization Token（管理员）

**请求体**：
```json
{
  "title": "新图书",
  "author": "作者名",
  "publisher": "出版社",
  "isbn": "9787111111111",
  "category_id": 1,
  "price": 39.90,
  "stock": 100,
  "cover_image": "https://...",
  "description": "图书简介",
  "publish_date": "2026-01-01",
  "pages": 300
}
```

**响应**：
```json
{
  "success": true,
  "message": "图书创建成功",
  "data": {
    "id": 19
  }
}
```

---

### 更新图书（管理员）

```http
PUT /api/books/:id
```

**请求头**：需要 Authorization Token（管理员）

**请求体**：同创建图书

**响应**：
```json
{
  "success": true,
  "message": "图书更新成功"
}
```

---

### 删除图书（管理员）

```http
DELETE /api/books/:id
```

**请求头**：需要 Authorization Token（管理员）

**响应**：
```json
{
  "success": true,
  "message": "图书删除成功"
}
```

---

### 获取分类列表

```http
GET /api/books/categories/list
```

**响应**：
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "校园",
      "description": "文学类图书",
      "sort_order": 1,
      "status": 1,
      "created_at": "2026-04-19T12:15:35.000Z",
      "updated_at": "2026-04-19T12:47:02.000Z"
    }
  ]
}
```

---

### 创建分类（管理员）

```http
POST /api/books/categories
```

**请求头**：需要 Authorization Token（管理员）

**请求体**：
```json
{
  "name": "新分类",
  "description": "分类描述",
  "sort_order": 10
}
```

---

### 更新分类（管理员）

```http
PUT /api/books/categories/:id
```

**请求头**：需要 Authorization Token（管理员）

---

### 删除分类（管理员）

```http
DELETE /api/books/categories/:id
```

**请求头**：需要 Authorization Token（管理员）

---

## 购物车相关接口

### 获取购物车

```http
GET /api/cart
```

**请求头**：需要 Authorization Token

**响应**：
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "book_id": 2,
        "title": "海贼王",
        "author": "尾田荣一郎",
        "price": 32.90,
        "cover_image": "https://...",
        "quantity": 2,
        "subtotal": 65.80
      }
    ],
    "totalAmount": "65.80"
  }
}
```

---

### 添加到购物车

```http
POST /api/cart
```

**请求头**：需要 Authorization Token

**请求体**：
```json
{
  "book_id": 1,
  "quantity": 1  // 可选，默认 1
}
```

**响应**：
```json
{
  "success": true,
  "message": "添加成功"
}
```

---

### 更新购物车数量

```http
PUT /api/cart/:id
```

**请求头**：需要 Authorization Token

**请求体**：
```json
{
  "quantity": 3
}
```

---

### 删除购物车项

```http
DELETE /api/cart/:id
```

**请求头**：需要 Authorization Token

---

## 订单相关接口

### 创建订单

```http
POST /api/orders
```

**请求头**：需要 Authorization Token

**请求体**：
```json
{
  "receiver_name": "张三",
  "receiver_phone": "13800138000",
  "receiver_address": "北京市朝阳区xx街道xx号",
  "remark": "请尽快发货",
  "payment_method": "alipay",
  "cart_item_ids": [1, 2, 3]
}
```

**响应**：
```json
{
  "success": true,
  "message": "订单创建成功",
  "data": {
    "order_id": 10,
    "order_no": "ORD20260419123456"
  }
}
```

---

### 获取用户订单列表

```http
GET /api/orders/my?page=1&limit=10&status=pending
```

**请求头**：需要 Authorization Token

**查询参数**：
- `page` - 页码
- `limit` - 每页数量
- `status` - 订单状态：`pending`, `paid`, `shipped`, `completed`, `cancelled`

**响应**：
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "id": 1,
        "order_no": "ORD20260419123456",
        "total_amount": "99.80",
        "status": "pending",
        "payment_method": "alipay",
        "receiver_name": "张三",
        "receiver_phone": "13800138000",
        "receiver_address": "北京市朝阳区xx街道",
        "remark": "请尽快发货",
        "created_at": "2026-04-19T15:30:00.000Z"
      }
    ],
    "total": 5,
    "page": 1,
    "limit": 10
  }
}
```

---

### 获取订单详情

```http
GET /api/orders/:id
```

**请求头**：需要 Authorization Token

**响应**：
```json
{
  "success": true,
  "data": {
    "order": {
      "id": 1,
      "order_no": "ORD20260419123456",
      "user_id": 2,
      "total_amount": "99.80",
      "status": "pending",
      "payment_method": "alipay",
      "receiver_name": "张三",
      "receiver_phone": "13800138000",
      "receiver_address": "北京市朝阳区xx街道",
      "remark": "请尽快发货",
      "created_at": "2026-04-19T15:30:00.000Z",
      "updated_at": "2026-04-19T15:30:00.000Z"
    },
    "items": [
      {
        "id": 1,
        "book_id": 2,
        "title": "海贼王",
        "author": "尾田荣一郎",
        "price": "32.90",
        "quantity": 2,
        "subtotal": "65.80",
        "cover_image": "https://..."
      }
    ]
  }
}
```

---

### 取消订单

```http
PUT /api/orders/:id/cancel
```

**请求头**：需要 Authorization Token

**响应**：
```json
{
  "success": true,
  "message": "订单已取消"
}
```

---

### 获取所有订单（管理员）

```http
GET /api/orders?page=1&limit=10&status=pending&keyword=ORD
```

**请求头**：需要 Authorization Token（管理员）

**查询参数**：
- `page` - 页码
- `limit` - 每页数量
- `status` - 订单状态
- `keyword` - 搜索关键词（订单号、收货人）

---

### 更新订单状态（管理员）

```http
PUT /api/orders/:id/status
```

**请求头**：需要 Authorization Token（管理员）

**请求体**：
```json
{
  "status": "shipped"  // pending, paid, shipped, completed, cancelled
}
```

---

## 评论相关接口

### 创建评论

```http
POST /api/reviews
```

**请求头**：需要 Authorization Token

**请求体**：
```json
{
  "book_id": 1,
  "rating": 5,
  "content": "非常好看的一本书！"
}
```

---

### 获取图书评论列表

```http
GET /api/reviews/book/:bookId?page=1&limit=10
```

**响应**：
```json
{
  "success": true,
  "data": {
    "reviews": [
      {
        "id": 1,
        "user_id": 2,
        "username": "luo",
        "rating": 5,
        "content": "非常好看的一本书！",
        "created_at": "2026-04-20T10:00:00.000Z"
      }
    ],
    "avgRating": 4.5,
    "reviewCount": 10
  }
}
```

---

### 获取用户评论列表

```http
GET /api/reviews/user?page=1&limit=10
```

**请求头**：需要 Authorization Token

---

### 删除评论

```http
DELETE /api/reviews/:id
```

**请求头**：需要 Authorization Token

---

## 收藏相关接口

### 添加收藏

```http
POST /api/favorites
```

**请求头**：需要 Authorization Token

**请求体**：
```json
{
  "book_id": 1
}
```

---

### 取消收藏

```http
DELETE /api/favorites/book/:bookId
```

**请求头**：需要 Authorization Token

---

### 获取收藏列表

```http
GET /api/favorites?page=1&limit=10
```

**请求头**：需要 Authorization Token

**响应**：
```json
{
  "success": true,
  "data": {
    "favorites": [
      {
        "id": 1,
        "book_id": 2,
        "title": "海贼王",
        "author": "尾田荣一郎",
        "price": "32.90",
        "cover_image": "https://...",
        "created_at": "2026-04-20T10:00:00.000Z"
      }
    ]
  }
}
```

---

### 检查是否已收藏

```http
GET /api/favorites/check/:bookId
```

**请求头**：需要 Authorization Token

**响应**：
```json
{
  "success": true,
  "data": {
    "isFavorited": true
  }
}
```

---

## 管理后台接口

### 获取统计数据

```http
GET /api/admin/dashboard
```

**请求头**：需要 Authorization Token（管理员）

**响应**：
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalUsers": 100,
      "totalBooks": 500,
      "totalOrders": 1000,
      "totalRevenue": "50000.00"
    },
    "top_books": [
      {
        "id": 1,
        "title": "龙珠",
        "sales": 100
      }
    ],
    "recent_orders": [
      {
        "id": 1,
        "order_no": "ORD20260419123456",
        "total_amount": "99.80",
        "status": "pending"
      }
    ]
  }
}
```

---

## 测试接口

### 健康检查

```http
GET /health
```

**响应**：
```json
{
  "status": "ok",
  "timestamp": "2026-07-02T14:30:00.000Z"
}
```

---

## 错误代码

| 错误码 | 说明 |
|-------|------|
| 40001 | 参数缺失或格式错误 |
| 40002 | 用户名或邮箱已存在 |
| 40101 | Token 无效或已过期 |
| 40102 | 用户名或密码错误 |
| 40301 | 权限不足 |
| 40302 | 账号已被禁用 |
| 40401 | 资源不存在 |
| 50001 | 数据库错误 |
| 50002 | 服务器内部错误 |

---

## 注意事项

1. **认证 Token**：除公开接口外，所有接口都需要在请求头中携带 Token
2. **权限控制**：管理员接口只能由 role 为 admin 的用户访问
3. **分页**：默认页码从 1 开始，不是 0
4. **时间格式**：所有时间使用 ISO 8601 格式（UTC）
5. **价格格式**：价格使用字符串类型，保留两位小数
6. **图片上传**：当前版本暂未实现图片上传，使用外部图片 URL

---

最后更新：2026-07-02
