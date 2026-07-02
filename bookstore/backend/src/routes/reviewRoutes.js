const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { authenticateToken } = require('../middleware/auth');

// 创建评论（需要登录）
router.post('/', authenticateToken, reviewController.createReview);

// 获取图书的评论列表（公开）
router.get('/book/:book_id', reviewController.getBookReviews);

// 获取用户的评论列表（需要登录）
router.get('/user', authenticateToken, reviewController.getUserReviews);

// 删除评论（需要登录）
router.delete('/:id', authenticateToken, reviewController.deleteReview);

module.exports = router;
