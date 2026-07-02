# Git 提交指南

按照以下步骤提交项目到 GitHub。

## 步骤 1：初始化 Git 仓库

```bash
cd /Users/wuxinyang/Desktop/1/bookstore

# 初始化 Git
git init

# 验证 .gitignore 是否生效
git check-ignore backend/.env
git check-ignore frontend/.env
git check-ignore backend/node_modules
git check-ignore frontend/node_modules
```

## 步骤 2：添加文件

```bash
# 添加所有文件
git add .

# 查看将要提交的文件
git status

# 确认以下文件不在列表中：
# - backend/.env
# - frontend/.env
# - backend/node_modules/
# - frontend/node_modules/
# - .DS_Store
```

## 步骤 3：首次提交

```bash
git commit -m "feat: 初始化在线书店系统

完整的在线书店管理系统，包括：

功能特性：
- 用户注册、登录、个人信息管理
- 图书浏览、搜索、分类筛选
- 购物车管理
- 订单创建和管理
- 图书收藏和评价
- 管理后台（图书、分类、订单、用户管理）
- 数据统计仪表盘

技术栈：
- 前端：React 18 + TypeScript + Ant Design + Vite
- 后端：Node.js + Express + MySQL
- 认证：JWT Token
- 数据库：MySQL 8.0

文档：
- 完整的 API 文档
- 详细的安装配置指南
- 问题修复记录
- 项目结构说明

默认账号：
- 管理员：admin / admin123
- 测试用户：luo / admin123"
```

## 步骤 4：在 GitHub 创建仓库

1. 访问 https://github.com
2. 点击右上角 "+" → "New repository"
3. 填写仓库信息：
   - **Repository name**: `bookstore` 或 `online-bookstore`
   - **Description**: `全栈在线书店系统 - React + Node.js + MySQL`
   - **Public** 或 **Private**（根据需要选择）
   - ⚠️ **不要**勾选 "Initialize with README"（因为本地已有）
   - **License**: MIT
4. 点击 "Create repository"

## 步骤 5：连接远程仓库

GitHub 会显示命令，使用以下格式（替换为你的用户名）：

```bash
# 添加远程仓库
git remote add origin https://github.com/YOUR_USERNAME/bookstore.git

# 或使用 SSH（如果已配置）
# git remote add origin git@github.com:YOUR_USERNAME/bookstore.git

# 设置主分支名称
git branch -M main

# 推送到 GitHub
git push -u origin main
```

## 步骤 6：验证提交

1. 刷新 GitHub 仓库页面
2. 确认文件已正确上传
3. 检查以下文件**不存在**：
   - ❌ `backend/.env`
   - ❌ `frontend/.env`
   - ❌ `node_modules/`

## 步骤 7：完善仓库信息

### 添加 About 信息
1. 点击仓库页面右上角的 ⚙️ 齿轮图标
2. 填写：
   - **Description**: `全栈在线书店系统 - React + TypeScript + Node.js + MySQL`
   - **Website**: 留空或填写部署地址
   - **Topics**: `react` `typescript` `nodejs` `express` `mysql` `bookstore` `e-commerce` `antd`
3. 保存

### 编辑 README（可选）
在 README.md 顶部添加徽章：

```markdown
# 在线书店系统

[![Node](https://img.shields.io/badge/node-%3E%3D16-brightgreen)](https://nodejs.org/)
[![React](https://img.shields.io/badge/react-18-blue)](https://react.dev/)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![MySQL](https://img.shields.io/badge/mysql-8.0-orange)](https://www.mysql.com/)

一个功能完整的全栈在线书店网站...
```

## 步骤 8：后续开发

### 创建开发分支
```bash
git checkout -b develop
git push -u origin develop
```

### 日常开发流程
```bash
# 创建功能分支
git checkout -b feature/new-feature

# 提交修改
git add .
git commit -m "feat: 添加新功能"

# 推送分支
git push -u origin feature/new-feature

# 在 GitHub 创建 Pull Request
# 合并后删除分支
git checkout main
git branch -d feature/new-feature
```

## 常见问题

### Q: 不小心提交了 .env 文件怎么办？

```bash
# 从 Git 中删除但保留本地文件
git rm --cached backend/.env
git rm --cached frontend/.env

# 提交删除
git commit -m "chore: 移除敏感配置文件"

# 推送
git push origin main
```

### Q: 如何更新已有的提交？

```bash
# 修改最后一次提交
git add .
git commit --amend

# 强制推送（谨慎使用）
git push --force origin main
```

### Q: 如何撤销某个文件的修改？

```bash
# 撤销工作区的修改
git checkout -- filename

# 取消暂存
git reset HEAD filename
```

## 推荐的 Git 配置

```bash
# 设置用户信息
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# 设置默认编辑器
git config --global core.editor "code --wait"

# 彩色输出
git config --global color.ui auto

# 查看配置
git config --list
```

## 保护主分支（可选）

在 GitHub 仓库设置中：
1. Settings → Branches
2. Add rule
3. Branch name pattern: `main`
4. 勾选：
   - Require pull request reviews before merging
   - Require status checks to pass before merging

---

现在你的项目已成功提交到 GitHub！🎉

下一步：
- 📝 编写更详细的文档
- 🧪 添加测试用例
- 🚀 部署到服务器
- 📸 添加项目截图

最后更新：2026-07-02
