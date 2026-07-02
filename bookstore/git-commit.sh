#!/bin/bash

# 在线书店项目 - Git 提交脚本
# 使用方法：chmod +x git-commit.sh && ./git-commit.sh

echo "🚀 开始准备提交到 GitHub..."
echo ""

# 检查是否在项目根目录
if [ ! -f "README.md" ] || [ ! -d "backend" ] || [ ! -d "frontend" ]; then
    echo "❌ 错误：请在项目根目录运行此脚本"
    exit 1
fi

# 检查 Git 是否已初始化
if [ ! -d ".git" ]; then
    echo "📦 初始化 Git 仓库..."
    git init
    echo "✅ Git 仓库初始化完成"
    echo ""
fi

# 检查敏感文件
echo "🔍 检查敏感文件..."
SENSITIVE_FILES=()

if [ -f "backend/.env" ]; then
    if git ls-files --error-unmatch backend/.env > /dev/null 2>&1; then
        SENSITIVE_FILES+=("backend/.env")
    fi
fi

if [ -f "frontend/.env" ]; then
    if git ls-files --error-unmatch frontend/.env > /dev/null 2>&1; then
        SENSITIVE_FILES+=("frontend/.env")
    fi
fi

if [ ${#SENSITIVE_FILES[@]} -gt 0 ]; then
    echo "⚠️  警告：发现已跟踪的敏感文件："
    for file in "${SENSITIVE_FILES[@]}"; do
        echo "  - $file"
    done
    echo ""
    read -p "是否要从 Git 中移除这些文件？(y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        for file in "${SENSITIVE_FILES[@]}"; do
            git rm --cached "$file"
            echo "✅ 已移除 $file"
        done
    fi
fi

# 添加所有文件
echo "📝 添加文件到暂存区..."
git add .
echo "✅ 文件添加完成"
echo ""

# 显示将要提交的文件
echo "📋 将要提交的文件："
git status --short
echo ""

# 确认提交
read -p "是否继续提交？(y/n) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ 已取消提交"
    exit 0
fi

# 提交
echo "💾 提交到本地仓库..."
git commit -m "feat: 初始化在线书店系统

完整的在线书店管理系统

功能特性：
- 用户注册/登录、个人信息管理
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

包含完整文档：API 文档、安装指南、问题修复记录"

echo "✅ 提交完成"
echo ""

# 检查远程仓库
if git remote | grep -q origin; then
    echo "🌐 发现远程仓库，准备推送..."
    git branch -M main

    read -p "是否推送到 GitHub？(y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        git push -u origin main
        echo "✅ 推送成功！"
    else
        echo "ℹ️  已跳过推送，稍后可以手动执行：git push -u origin main"
    fi
else
    echo "ℹ️  未配置远程仓库"
    echo ""
    echo "请按以下步骤操作："
    echo "1. 在 GitHub 创建新仓库"
    echo "2. 执行以下命令（替换为你的仓库地址）："
    echo ""
    echo "   git remote add origin https://github.com/YOUR_USERNAME/bookstore.git"
    echo "   git branch -M main"
    echo "   git push -u origin main"
fi

echo ""
echo "🎉 完成！"
echo ""
echo "📚 相关文档："
echo "  - README.md - 项目说明"
echo "  - QUICKSTART.md - 快速开始"
echo "  - docs/GIT_GUIDE.md - Git 操作指南"
echo "  - PROJECT_SUMMARY.md - 项目总结"
