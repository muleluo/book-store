const { pool } = require('../config/database');

// 创建评论
exports.createReview = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { book_id, order_id, rating, content } = req.body;
    const user_id = req.user.id;

    // 验证必填字段
    if (!book_id || !order_id || !rating) {
      return res.status(400).json({
        success: false,
        message: '图书ID、订单ID和评分为必填项'
      });
    }

    // 验证评分范围
    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: '评分必须在1-5之间'
      });
    }

    await connection.beginTransaction();

    // 检查订单是否属于该用户且已完成
    const [orders] = await connection.query(
      'SELECT id, status FROM orders WHERE id = ? AND user_id = ?',
      [order_id, user_id]
    );

    if (orders.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: '订单不存在'
      });
    }

    if (orders[0].status !== 'completed') {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: '只能评价已完成的订单'
      });
    }

    // 检查该订单中是否包含该图书
    const [orderItems] = await connection.query(
      'SELECT id FROM order_items WHERE order_id = ? AND book_id = ?',
      [order_id, book_id]
    );

    if (orderItems.length === 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: '该订单中不包含此图书'
      });
    }

    // 检查是否已经评价过
    const [existingReviews] = await connection.query(
      'SELECT id FROM reviews WHERE user_id = ? AND book_id = ? AND order_id = ?',
      [user_id, book_id, order_id]
    );

    if (existingReviews.length > 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: '您已经评价过该图书'
      });
    }

    // 创建评论
    const [result] = await connection.query(
      'INSERT INTO reviews (book_id, user_id, order_id, rating, content) VALUES (?, ?, ?, ?, ?)',
      [book_id, user_id, order_id, rating, content || null]
    );

    await connection.commit();

    res.status(201).json({
      success: true,
      message: '评价成功',
      data: {
        id: result.insertId,
        book_id,
        rating,
        content
      }
    });
  } catch (error) {
    await connection.rollback();
    console.error('创建评论错误:', error);
    res.status(500).json({
      success: false,
      message: '评价失败',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// 获取图书的评论列表
exports.getBookReviews = async (req, res) => {
  try {
    const { book_id } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // 获取评论列表
    const [reviews] = await pool.query(
      `SELECT r.id, r.rating, r.content, r.created_at,
              u.username, u.real_name
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.book_id = ?
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`,
      [book_id, limit, offset]
    );

    // 获取总数
    const [countResult] = await pool.query(
      'SELECT COUNT(*) as total FROM reviews WHERE book_id = ?',
      [book_id]
    );

    // 获取平均评分
    const [avgResult] = await pool.query(
      'SELECT AVG(rating) as avg_rating, COUNT(*) as review_count FROM reviews WHERE book_id = ?',
      [book_id]
    );

    res.json({
      success: true,
      data: {
        reviews,
        total: countResult[0].total,
        avg_rating: avgResult[0].avg_rating ? parseFloat(avgResult[0].avg_rating).toFixed(1) : 0,
        review_count: avgResult[0].review_count
      }
    });
  } catch (error) {
    console.error('获取评论列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取评论列表失败',
      error: error.message
    });
  }
};

// 获取用户的评论列表
exports.getUserReviews = async (req, res) => {
  try {
    const user_id = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const [reviews] = await pool.query(
      `SELECT r.id, r.rating, r.content, r.created_at,
              b.id as book_id, b.title as book_title, b.cover_image
       FROM reviews r
       JOIN books b ON r.book_id = b.id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`,
      [user_id, limit, offset]
    );

    const [countResult] = await pool.query(
      'SELECT COUNT(*) as total FROM reviews WHERE user_id = ?',
      [user_id]
    );

    res.json({
      success: true,
      data: {
        reviews,
        total: countResult[0].total
      }
    });
  } catch (error) {
    console.error('获取用户评论列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取评论列表失败',
      error: error.message
    });
  }
};

// 删除评论
exports.deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;
    const user_role = req.user.role;

    // 检查评论是否存在
    const [reviews] = await pool.query(
      'SELECT user_id FROM reviews WHERE id = ?',
      [id]
    );

    if (reviews.length === 0) {
      return res.status(404).json({
        success: false,
        message: '评论不存在'
      });
    }

    // 只有评论作者或管理员可以删除
    if (reviews[0].user_id !== user_id && user_role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: '无权删除此评论'
      });
    }

    await pool.query('DELETE FROM reviews WHERE id = ?', [id]);

    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    console.error('删除评论错误:', error);
    res.status(500).json({
      success: false,
      message: '删除失败',
      error: error.message
    });
  }
};

module.exports = exports;
