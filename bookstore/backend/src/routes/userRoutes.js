const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// 公开路由
router.post('/register', userController.register);
router.post('/login', userController.login);

// 需要认证的路由
router.get('/profile', authenticateToken, userController.getCurrentUser);
router.put('/profile', authenticateToken, userController.updateProfile);
router.put('/password', authenticateToken, userController.changePassword);

// 管理员路由
router.get('/list', authenticateToken, requireAdmin, userController.getAllUsers);
router.put('/:id/status', authenticateToken, requireAdmin, userController.updateUserStatus);

module.exports = router;
