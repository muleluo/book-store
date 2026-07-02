const { pool } = require('../config/database');

// 获取用户购物车
exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const [cartItems] = await pool.query(
      `SELECT c.id, c.book_id, c.quantity, c.created_at,
              b.title, b.author, b.price, b.cover_image, b.stock
       FROM cart c
       INNER JOIN books b ON c.book_id = b.id
       WHERE c.user_id = ? AND b.status = 1
       ORDER BY c.created_at DESC`,
      [userId]
    );

    // 计算总价
    const totalAmount = cartItems.reduce((sum, item) => {
      return sum + (parseFloat(item.price) * item.quantity);
    }, 0);

    res.json({
      success: true,
      data: {
        items: cartItems,
        totalAmount: totalAmount.toFixed(2)
      }
    });
  } catch (error) {
    console.error('获取购物车错误:', error);
    res.status(500).json({
      success: false,
      message: '获取购物车失败',
      error: error.message
    });
  }
};

// 添加商品到购物车
exports.addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { book_id, quantity = 1 } = req.body;

    if (!book_id) {
      return res.status(400).json({
        success: false,
        message: '图书ID为必填项'
      });
    }

    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        message: '数量必须大于0'
      });
    }

    // 检查图书是否存在且有库存
    const [books] = await pool.query(
      'SELECT id, stock, status FROM books WHERE id = ?',
      [book_id]
    );

    if (books.length === 0) {
      return res.status(404).json({
        success: false,
        message: '图书不存在'
      });
    }

    const book = books[0];

    if (book.status === 0) {
      return res.status(400).json({
        success: false,
        message: '该图书已下架'
      });
    }

    if (book.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: '库存不足'
      });
    }

    // 检查购物车中是否已有该商品
    const [existingItems] = await pool.query(
      'SELECT id, quantity FROM cart WHERE user_id = ? AND book_id = ?',
      [userId, book_id]
    );

    if (existingItems.length > 0) {
      // 更新数量
      const newQuantity = existingItems[0].quantity + quantity;

      if (newQuantity > book.stock) {
        return res.status(400).json({
          success: false,
          message: '库存不足'
        });
      }

      await pool.query(
        'UPDATE cart SET quantity = ? WHERE id = ?',
        [newQuantity, existingItems[0].id]
      );

      res.json({
        success: true,
        message: '购物车已更新'
      });
    } else {
      // 添加新商品
      await pool.query(
        'INSERT INTO cart (user_id, book_id, quantity) VALUES (?, ?, ?)',
        [userId, book_id, quantity]
      );

      res.status(201).json({
        success: true,
        message: '已添加到购物车'
      });
    }
  } catch (error) {
    console.error('添加购物车错误:', error);
    res.status(500).json({
      success: false,
      message: '添加购物车失败',
      error: error.message
    });
  }
};

// 更新购物车商品数量
exports.updateCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: '数量必须大于0'
      });
    }

    // 检查购物车项是否存在
    const [cartItems] = await pool.query(
      `SELECT c.id, c.book_id, b.stock
       FROM cart c
       INNER JOIN books b ON c.book_id = b.id
       WHERE c.id = ? AND c.user_id = ?`,
      [id, userId]
    );

    if (cartItems.length === 0) {
      return res.status(404).json({
        success: false,
        message: '购物车项不存在'
      });
    }

    const cartItem = cartItems[0];

    if (quantity > cartItem.stock) {
      return res.status(400).json({
        success: false,
        message: '库存不足'
      });
    }

    // 更新数量
    await pool.query(
      'UPDATE cart SET quantity = ? WHERE id = ?',
      [quantity, id]
    );

    res.json({
      success: true,
      message: '购物车已更新'
    });
  } catch (error) {
    console.error('更新购物车错误:', error);
    res.status(500).json({
      success: false,
      message: '更新购物车失败',
      error: error.message
    });
  }
};

// 删除购物车商品
exports.removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // 检查购物车项是否存在
    const [cartItems] = await pool.query(
      'SELECT id FROM cart WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (cartItems.length === 0) {
      return res.status(404).json({
        success: false,
        message: '购物车项不存在'
      });
    }

    // 删除
    await pool.query('DELETE FROM cart WHERE id = ?', [id]);

    res.json({
      success: true,
      message: '已从购物车移除'
    });
  } catch (error) {
    console.error('删除购物车错误:', error);
    res.status(500).json({
      success: false,
      message: '删除购物车失败',
      error: error.message
    });
  }
};

// 清空购物车
exports.clearCart = async (req, res) => {
  try {
    const userId = req.user.id;

    await pool.query('DELETE FROM cart WHERE user_id = ?', [userId]);

    res.json({
      success: true,
      message: '购物车已清空'
    });
  } catch (error) {
    console.error('清空购物车错误:', error);
    res.status(500).json({
      success: false,
      message: '清空购物车失败',
      error: error.message
    });
  }
};
