const { pool } = require('../config/database');

// 添加收藏
exports.addFavorite = async (req, res) => {
  try {
    const { book_id } = req.body;
    const user_id = req.user.id;

    if (!book_id) {
      return res.status(400).json({
        success: false,
        message: '图书ID为必填项'
      });
    }

    // 检查图书是否存在
    const [books] = await pool.query('SELECT id FROM books WHERE id = ?', [book_id]);
    if (books.length === 0) {
      return res.status(404).json({
        success: false,
        message: '图书不存在'
      });
    }

    // 检查是否已收藏
    const [existing] = await pool.query(
      'SELECT id FROM favorites WHERE user_id = ? AND book_id = ?',
      [user_id, book_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: '已经收藏过该图书'
      });
    }

    // 添加收藏
    await pool.query(
      'INSERT INTO favorites (user_id, book_id) VALUES (?, ?)',
      [user_id, book_id]
    );

    res.status(201).json({
      success: true,
      message: '收藏成功'
    });
  } catch (error) {
    console.error('添加收藏错误:', error);
    res.status(500).json({
      success: false,
      message: '收藏失败',
      error: error.message
    });
  }
};

// 取消收藏
exports.removeFavorite = async (req, res) => {
  try {
    const { book_id } = req.params;
    const user_id = req.user.id;

    const [result] = await pool.query(
      'DELETE FROM favorites WHERE user_id = ? AND book_id = ?',
      [user_id, book_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '收藏记录不存在'
      });
    }

    res.json({
      success: true,
      message: '取消收藏成功'
    });
  } catch (error) {
    console.error('取消收藏错误:', error);
    res.status(500).json({
      success: false,
      message: '取消收藏失败',
      error: error.message
    });
  }
};

// 获取用户收藏列表
exports.getUserFavorites = async (req, res) => {
  try {
    const user_id = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const offset = (page - 1) * limit;

    const [favorites] = await pool.query(
      `SELECT f.id, f.created_at,
              b.id as book_id, b.title, b.author, b.price, b.cover_image,
              b.stock, b.sales, c.name as category_name
       FROM favorites f
       JOIN books b ON f.book_id = b.id
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC
       LIMIT ? OFFSET ?`,
      [user_id, limit, offset]
    );

    const [countResult] = await pool.query(
      'SELECT COUNT(*) as total FROM favorites WHERE user_id = ?',
      [user_id]
    );

    res.json({
      success: true,
      data: {
        favorites,
        total: countResult[0].total
      }
    });
  } catch (error) {
    console.error('获取收藏列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取收藏列表失败',
      error: error.message
    });
  }
};

// 检查是否已收藏
exports.checkFavorite = async (req, res) => {
  try {
    const { book_id } = req.params;
    const user_id = req.user.id;

    const [favorites] = await pool.query(
      'SELECT id FROM favorites WHERE user_id = ? AND book_id = ?',
      [user_id, book_id]
    );

    res.json({
      success: true,
      data: {
        isFavorited: favorites.length > 0
      }
    });
  } catch (error) {
    console.error('检查收藏状态错误:', error);
    res.status(500).json({
      success: false,
      message: '检查收藏状态失败',
      error: error.message
    });
  }
};

module.exports = exports;
