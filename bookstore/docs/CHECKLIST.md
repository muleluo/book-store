# GitHub 提交前检查清单

提交到 GitHub 前，请确认以下事项：

## ✅ 文件检查

### 必须包含的文件
- [x] README.md - 项目说明
- [x] LICENSE - 开源许可证
- [x] .gitignore - Git 忽略配置
- [x] CONTRIBUTING.md - 贡献指南
- [x] QUICKSTART.md - 快速开始
- [x] backend/.env.example - 后端环境变量示例
- [x] frontend/.env.example - 前端环境变量示例
- [x] backend/database.sql - 数据库脚本
- [x] docs/API.md - API 文档
- [x] docs/SETUP.md - 安装指南
- [x] docs/FIXES.md - 问题修复记录
- [x] docs/STRUCTURE.md - 项目结构说明

### 必须忽略的文件（不能提交）
- [ ] backend/.env - 包含真实密码
- [ ] frontend/.env - 包含配置
- [ ] backend/node_modules/ - 依赖包
- [ ] frontend/node_modules/ - 依赖包
- [ ] .DS_Store - macOS 系统文件
- [ ] *.log - 日志文件

## ✅ 代码检查

### 敏感信息
- [ ] 确认所有真实密码已从代码中移除
- [ ] 确认没有硬编码的 API 密钥
- [ ] 确认没有个人信息（邮箱、电话等）
- [ ] 确认 JWT_SECRET 使用占位符

### 代码质量
- [ ] 删除了调试用的 console.log
- [ ] 删除了注释掉的无用代码
- [ ] 代码格式统一
- [ ] 没有语法错误

## ✅ 配置检查

### 后端配置
- [ ] .env.example 使用占位符密码
- [ ] database.sql 可正常导入
- [ ] package.json 中的依赖版本正确

### 前端配置
- [ ] .env.example 配置正确
- [ ] package.json 中的依赖版本正确
- [ ] 没有硬编码的 API URL

## ✅ 文档检查

### README.md
- [ ] 项目介绍清晰
- [ ] 安装步骤完整
- [ ] 默认账号信息正确
- [ ] 截图或 GIF 演示（可选）

### 其他文档
- [ ] API 文档准确
- [ ] 安装指南完整
- [ ] 修复记录详细
- [ ] 联系方式正确

## ✅ 功能测试

### 核心功能
- [ ] 用户注册/登录正常
- [ ] 图书浏览/搜索正常
- [ ] 购物车功能正常
- [ ] 订单创建正常
- [ ] 管理后台可访问

### 接口测试
- [ ] 所有 API 路径正确（复数形式）
- [ ] 响应数据格式正确
- [ ] 错误处理正常
- [ ] 认证机制正常

## ✅ Git 操作

### 提交前
```bash
# 查看将要提交的文件
git status

# 确认没有 .env 文件
git status | grep .env

# 确认 .gitignore 生效
git check-ignore backend/.env
git check-ignore frontend/.env
git check-ignore backend/node_modules
git check-ignore frontend/node_modules
```

### 初始化仓库
```bash
cd /Users/wuxinyang/Desktop/1/bookstore

# 初始化 Git（如果还没有）
git init

# 添加所有文件
git add .

# 查看将要提交的文件
git status

# 提交
git commit -m "feat: 初始化在线书店项目

- 完整的用户端和管理端功能
- React + TypeScript + Ant Design 前端
- Node.js + Express + MySQL 后端
- 包含完整的 API 文档和安装指南"

# 添加远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/yourusername/bookstore.git

# 推送到 GitHub
git push -u origin main
```

## ✅ GitHub 仓库设置

### 创建仓库后
- [ ] 添加项目描述
- [ ] 添加相关标签（tags）：`react`, `nodejs`, `mysql`, `bookstore`, `e-commerce`
- [ ] 设置 About 部分
- [ ] 选择开源许可证（MIT）
- [ ] 添加 .gitignore（Node）

### README 优化
- [ ] 添加徽章（可选）
  - ![Node](https://img.shields.io/badge/node-%3E%3D16-brightgreen)
  - ![React](https://img.shields.io/badge/react-18-blue)
  - ![License](https://img.shields.io/badge/license-MIT-green)

## ✅ 最后检查

执行以下命令确认项目可以正常运行：

```bash
# 测试后端
cd backend
npm install
npm start
# 访问 http://localhost:3000/health

# 测试前端（新终端）
cd frontend
npm install
npm run dev
# 访问 http://localhost:5173

# 测试登录功能
# 用户名：admin，密码：admin123
```

## ✅ 提交后

### GitHub 页面完善
- [ ] 编辑 README（添加仓库链接）
- [ ] 创建 Release（可选）
- [ ] 启用 Issues
- [ ] 添加 Topics
- [ ] 设置项目 Homepage URL（如果已部署）

### 分享
- [ ] 更新个人简历项目经历
- [ ] 分享到社交媒体（可选）

---

## 常用 Git 命令

```bash
# 查看状态
git status

# 查看差异
git diff

# 查看提交历史
git log --oneline

# 撤销未提交的修改
git checkout -- <file>

# 修改最后一次提交
git commit --amend

# 查看远程仓库
git remote -v

# 拉取最新代码
git pull origin main

# 创建新分支
git checkout -b feature/new-feature

# 合并分支
git checkout main
git merge feature/new-feature
```

---

## 问题排查

### 提交了敏感文件怎么办？

```bash
# 从 Git 历史中删除文件
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch backend/.env" \
  --prune-empty --tag-name-filter cat -- --all

# 强制推送
git push origin --force --all
```

### 需要修改提交信息？

```bash
# 修改最后一次提交信息
git commit --amend -m "新的提交信息"

# 强制推送
git push --force
```

---

完成以上检查后，你的项目就可以安全地提交到 GitHub 了！

最后更新：2026-07-02
