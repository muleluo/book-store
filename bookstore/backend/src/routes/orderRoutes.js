const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// 用户路由
router.post('/', authenticateToken, orderController.createOrder);
router.get('/my', authenticateToken, orderController.getUserOrders);
router.get('/:id', authenticateToken, orderController.getOrderDetail);
router.put('/:id/cancel', authenticateToken, orderController.cancelOrder);

// 管理员路由
router.get('/', authenticateToken, requireAdmin, orderController.getAllOrders);
router.put('/:id/status', authenticateToken, requireAdmin, orderController.updateOrderStatus);

module.exports = router;
