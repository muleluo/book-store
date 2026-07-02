# 数据库设计文档

## 数据库概述

数据库名称：`bookstore`
字符集：`utf8mb4`
排序规则：`utf8mb4_unicode_ci`

## 数据表设计

### 1. 用户表 (users)

存储系统用户信息，包括普通用户和管理员。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 用户ID |
| username | VARCHAR(50) | NOT NULL, UNIQUE | 用户名 |
| password | VARCHAR(255) | NOT NULL | 密码（bcrypt加密） |
| email | VARCHAR(100) | NOT NULL, UNIQUE | 邮箱 |
| phone | VARCHAR(20) | NULL | 手机号 |
| real_name | VARCHAR(50) | NULL | 真实姓名 |
| address | TEXT | NULL | 收货地址 |
| role | ENUM('user', 'admin') | DEFAULT 'user' | 角色 |
| status | TINYINT | DEFAULT 1 | 状态：0-禁用，1-启用 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

**索引：**
- idx_username (username)
- idx_email (email)
- idx_role (role)

### 2. 图书分类表 (categories)

存储图书分类信息。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 分类ID |
| name | VARCHAR(50) | NOT NULL, UNIQUE | 分类名称 |
| description | TEXT | NULL | 分类描述 |
| sort_order | INT | DEFAULT 0 | 排序顺序 |
| status | TINYINT | DEFAULT 1 | 状态：0-禁用，1-启用 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

**索引：**
- idx_name (name)
- idx_sort (sort_order)

### 3. 图书表 (books)

存储图书详细信息。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 图书ID |
| title | VARCHAR(200) | NOT NULL | 书名 |
| author | VARCHAR(100) | NOT NULL | 作者 |
| publisher | VARCHAR(100) | NULL | 出版社 |
| isbn | VARCHAR(20) | UNIQUE | ISBN编号 |
| category_id | INT | FOREIGN KEY | 分类ID |
| price | DECIMAL(10, 2) | NOT NULL | 价格 |
| stock | INT | DEFAULT 0 | 库存数量 |
| cover_image | VARCHAR(255) | NULL | 封面图片URL |
| description | TEXT | NULL | 图书描述 |
| publish_date | DATE | NULL | 出版日期 |
| pages | INT | NULL | 页数 |
| status | TINYINT | DEFAULT 1 | 状态：0-下架，1-上架 |
| sales | INT | DEFAULT 0 | 销量 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

**外键：**
- category_id → categories(id) ON DELETE SET NULL

**索引：**
- idx_title (title)
- idx_author (author)
- idx_category (category_id)
- idx_isbn (isbn)
- idx_status (status)

### 4. 购物车表 (cart)

存储用户购物车信息。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 购物车ID |
| user_id | INT | NOT NULL, FOREIGN KEY | 用户ID |
| book_id | INT | NOT NULL, FOREIGN KEY | 图书ID |
| quantity | INT | DEFAULT 1 | 数量 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

**外键：**
- user_id → users(id) ON DELETE CASCADE
- book_id → books(id) ON DELETE CASCADE

**唯一约束：**
- uk_user_book (user_id, book_id)

**索引：**
- idx_user (user_id)

### 5. 订单表 (orders)

存储订单主表信息。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 订单ID |
| order_no | VARCHAR(50) | NOT NULL, UNIQUE | 订单号 |
| user_id | INT | NOT NULL, FOREIGN KEY | 用户ID |
| total_amount | DECIMAL(10, 2) | NOT NULL | 订单总金额 |
| status | ENUM | DEFAULT 'pending' | 订单状态 |
| receiver_name | VARCHAR(50) | NOT NULL | 收货人姓名 |
| receiver_phone | VARCHAR(20) | NOT NULL | 收货人电话 |
| receiver_address | TEXT | NOT NULL | 收货地址 |
| remark | TEXT | NULL | 订单备注 |
| payment_time | TIMESTAMP | NULL | 支付时间 |
| ship_time | TIMESTAMP | NULL | 发货时间 |
| complete_time | TIMESTAMP | NULL | 完成时间 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

**订单状态枚举值：**
- pending: 待支付
- paid: 已支付
- shipped: 已发货
- completed: 已完成
- cancelled: 已取消

**外键：**
- user_id → users(id) ON DELETE CASCADE

**索引：**
- idx_order_no (order_no)
- idx_user (user_id)
- idx_status (status)
- idx_created (created_at)

### 6. 订单详情表 (order_items)

存储订单中的图书详情。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 订单详情ID |
| order_id | INT | NOT NULL, FOREIGN KEY | 订单ID |
| book_id | INT | NOT NULL, FOREIGN KEY | 图书ID |
| book_title | VARCHAR(200) | NOT NULL | 图书名称（冗余） |
| book_price | DECIMAL(10, 2) | NOT NULL | 购买时价格（冗余） |
| quantity | INT | NOT NULL | 购买数量 |
| subtotal | DECIMAL(10, 2) | NOT NULL | 小计 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

**外键：**
- order_id → orders(id) ON DELETE CASCADE
- book_id → books(id) ON DELETE RESTRICT

**索引：**
- idx_order (order_id)
- idx_book (book_id)

## 数据关系图

```
users (用户表)
  ├── cart (购物车表) - 一对多
  ├── orders (订单表) - 一对多
  
categories (分类表)
  └── books (图书表) - 一对多
  
books (图书表)
  ├── cart (购物车表) - 一对多
  └── order_items (订单详情表) - 一对多
  
orders (订单表)
  └── order_items (订单详情表) - 一对多
```

## 初始数据

### 默认管理员账号
- 用户名：admin
- 密码：admin123
- 邮箱：admin@bookstore.com
- 角色：admin

### 默认图书分类
1. 文学
2. 科技
3. 历史
4. 艺术
5. 教育
6. 经济

## 数据库初始化

执行以下命令初始化数据库：

```bash
mysql -u root -p < backend/database.sql
```

或在 MySQL 客户端中执行：

```sql
source /path/to/backend/database.sql;
```
