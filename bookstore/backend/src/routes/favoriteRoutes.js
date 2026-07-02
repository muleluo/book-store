const express = require('express');
const router = express.Router();
const favoriteController = require('../controllers/favoriteController');
const { authenticateToken } = require('../middleware/auth');

// 所有收藏相关接口都需要登录
router.use(authenticateToken);

// 添加收藏
router.post('/', favoriteController.addFavorite);

// 获取用户收藏列表
router.get('/', favoriteController.getUserFavorites);

// 检查是否已收藏
router.get('/check/:book_id', favoriteController.checkFavorite);

// 取消收藏
router.delete('/:book_id', favoriteController.removeFavorite);

module.exports = router;
