const { pool } = require('../config/database');

// 生成订单号
const generateOrderNo = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `ORD${timestamp}${random}`;
};

// 创建订单
exports.createOrder = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const userId = req.user.id;
    const { receiver_name, receiver_phone, receiver_address, remark, cart_item_ids } = req.body;

    // 验证必填字段
    if (!receiver_name || !receiver_phone || !receiver_address) {
      return res.status(400).json({
        success: false,
        message: '收货人信息为必填项'
      });
    }

    if (!cart_item_ids || cart_item_ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: '请选择要购买的商品'
      });
    }

    await connection.beginTransaction();

    // 获取购物车商品信息
    const [cartItems] = await connection.query(
      `SELECT c.id, c.book_id, c.quantity, b.title, b.price, b.stock
       FROM cart c
       INNER JOIN books b ON c.book_id = b.id
       WHERE c.id IN (?) AND c.user_id = ? AND b.status = 1`,
      [cart_item_ids, userId]
    );

    if (cartItems.length === 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: '购物车中没有可购买的商品'
      });
    }

    // 检查库存并计算总金额
    let totalAmount = 0;
    for (const item of cartItems) {
      if (item.stock < item.quantity) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: `《${item.title}》库存不足`
        });
      }
      totalAmount += parseFloat(item.price) * item.quantity;
    }

    // 生成订单号
    const orderNo = generateOrderNo();

    // 创建订单
    const [orderResult] = await connection.query(
      `INSERT INTO orders (order_no, user_id, total_amount, receiver_name, receiver_phone, receiver_address, remark)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [orderNo, userId, totalAmount, receiver_name, receiver_phone, receiver_address, remark || null]
    );

    const orderId = orderResult.insertId;

    // 创建订单详情并更新库存和销量
    for (const item of cartItems) {
      // 插入订单详情
      await connection.query(
        `INSERT INTO order_items (order_id, book_id, book_title, book_price, quantity, subtotal)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [orderId, item.book_id, item.title, item.price, item.quantity, parseFloat(item.price) * item.quantity]
      );

      // 更新库存和销量
      await connection.query(
        'UPDATE books SET stock = stock - ?, sales = sales + ? WHERE id = ?',
        [item.quantity, item.quantity, item.book_id]
      );
    }

    // 删除购物车中的商品
    await connection.query(
      'DELETE FROM cart WHERE id IN (?)',
      [cart_item_ids]
    );

    await connection.commit();

    res.status(201).json({
      success: true,
      message: '订单创建成功',
      data: {
        order_id: orderId,
        order_no: orderNo,
        total_amount: totalAmount.toFixed(2)
      }
    });
  } catch (error) {
    await connection.rollback();
    console.error('创建订单错误:', error);
    res.status(500).json({
      success: false,
      message: '创建订单失败',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// 获取用户订单列表
exports.getUserOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10, status = '' } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM orders WHERE user_id = ?';
    let countQuery = 'SELECT COUNT(*) as total FROM orders WHERE user_id = ?';
    const params = [userId];
    const countParams = [userId];

    if (status) {
      query += ' AND status = ?';
      countQuery += ' AND status = ?';
      params.push(status);
      countParams.push(status);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [orders] = await pool.query(query, params);
    const [countResult] = await pool.query(countQuery, countParams);

    res.json({
      success: true,
      data: {
        orders,
        total: countResult[0].total,
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('获取订单列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取订单列表失败',
      error: error.message
    });
  }
};

// 获取订单详情
exports.getOrderDetail = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // 获取订单信息
    const [orders] = await pool.query(
      'SELECT * FROM orders WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: '订单不存在'
      });
    }

    // 获取订单详情
    const [orderItems] = await pool.query(
      'SELECT * FROM order_items WHERE order_id = ?',
      [id]
    );

    res.json({
      success: true,
      data: {
        order: orders[0],
        items: orderItems
      }
    });
  } catch (error) {
    console.error('获取订单详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取订单详情失败',
      error: error.message
    });
  }
};

// 取消订单
exports.cancelOrder = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const userId = req.user.id;
    const { id } = req.params;

    await connection.beginTransaction();

    // 检查订单是否存在且属于当前用户
    const [orders] = await connection.query(
      'SELECT id, status FROM orders WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (orders.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: '订单不存在'
      });
    }

    const order = orders[0];

    // 只有待支付状态的订单可以取消
    if (order.status !== 'pending') {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: '该订单无法取消'
      });
    }

    // 获取订单详情
    const [orderItems] = await connection.query(
      'SELECT book_id, quantity FROM order_items WHERE order_id = ?',
      [id]
    );

    // 恢复库存和销量
    for (const item of orderItems) {
      await connection.query(
        'UPDATE books SET stock = stock + ?, sales = sales - ? WHERE id = ?',
        [item.quantity, item.quantity, item.book_id]
      );
    }

    // 更新订单状态
    await connection.query(
      'UPDATE orders SET status = ? WHERE id = ?',
      ['cancelled', id]
    );

    await connection.commit();

    res.json({
      success: true,
      message: '订单已取消'
    });
  } catch (error) {
    await connection.rollback();
    console.error('取消订单错误:', error);
    res.status(500).json({
      success: false,
      message: '取消订单失败',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// 获取所有订单（管理员）
exports.getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status = '', keyword = '' } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT o.*, u.username FROM orders o LEFT JOIN users u ON o.user_id = u.id WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as total FROM orders o WHERE 1=1';
    const params = [];
    const countParams = [];

    if (status) {
      query += ' AND o.status = ?';
      countQuery += ' AND o.status = ?';
      params.push(status);
      countParams.push(status);
    }

    if (keyword) {
      query += ' AND (o.order_no LIKE ? OR o.receiver_name LIKE ? OR o.receiver_phone LIKE ?)';
      countQuery += ' AND (o.order_no LIKE ? OR o.receiver_name LIKE ? OR o.receiver_phone LIKE ?)';
      const searchTerm = `%${keyword}%`;
      params.push(searchTerm, searchTerm, searchTerm);
      countParams.push(searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [orders] = await pool.query(query, params);
    const [countResult] = await pool.query(countQuery, countParams);

    res.json({
      success: true,
      data: {
        orders,
        total: countResult[0].total,
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('获取订单列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取订单列表失败',
      error: error.message
    });
  }
};

// 更新订单状态（管理员）
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'paid', 'shipped', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: '无效的订单状态'
      });
    }

    // 检查订单是否存在
    const [orders] = await pool.query('SELECT id FROM orders WHERE id = ?', [id]);
    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: '订单不存在'
      });
    }

    // 更新状态和对应的时间字段
    let updateQuery = 'UPDATE orders SET status = ?';
    const params = [status];

    if (status === 'paid') {
      updateQuery += ', payment_time = NOW()';
    } else if (status === 'shipped') {
      updateQuery += ', ship_time = NOW()';
    } else if (status === 'completed') {
      updateQuery += ', complete_time = NOW()';
    }

    updateQuery += ' WHERE id = ?';
    params.push(id);

    await pool.query(updateQuery, params);

    res.json({
      success: true,
      message: '订单状态已更新'
    });
  } catch (error) {
    console.error('更新订单状态错误:', error);
    res.status(500).json({
      success: false,
      message: '更新订单状态失败',
      error: error.message
    });
  }
};
