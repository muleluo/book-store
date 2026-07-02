const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// 公开路由
router.get('/', bookController.getAllBooks);
router.get('/recommended', bookController.getRecommendedBooks);
router.get('/:id', bookController.getBookById);
router.get('/categories/list', bookController.getAllCategories);

// 管理员路由 - 图书管理
router.post('/', authenticateToken, requireAdmin, bookController.createBook);
router.put('/:id', authenticateToken, requireAdmin, bookController.updateBook);
router.delete('/:id', authenticateToken, requireAdmin, bookController.deleteBook);

// 管理员路由 - 分类管理
router.post('/categories', authenticateToken, requireAdmin, bookController.createCategory);
router.put('/categories/:id', authenticateToken, requireAdmin, bookController.updateCategory);
router.delete('/categories/:id', authenticateToken, requireAdmin, bookController.deleteCategory);

module.exports = router;
