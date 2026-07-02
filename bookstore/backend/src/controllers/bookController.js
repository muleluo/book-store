const { pool } = require('../config/database');

// 获取推荐图书
exports.getRecommendedBooks = async (req, res) => {
  try {
    const { book_id, limit = 6 } = req.query;

    let query = '';
    let params = [];

    if (book_id) {
      // 基于当前图书推荐：同分类的热门图书
      query = `
        SELECT b.*, c.name as category_name
        FROM books b
        LEFT JOIN categories c ON b.category_id = c.id
        WHERE b.status = 1
          AND b.id != ?
          AND b.category_id = (SELECT category_id FROM books WHERE id = ?)
        ORDER BY b.sales DESC, b.created_at DESC
        LIMIT ?
      `;
      params = [book_id, book_id, parseInt(limit)];
    } else {
      // 首页推荐：综合销量和评分
      query = `
        SELECT b.*, c.name as category_name
        FROM books b
        LEFT JOIN categories c ON b.category_id = c.id
        WHERE b.status = 1
        ORDER BY b.sales DESC, b.created_at DESC
        LIMIT ?
      `;
      params = [parseInt(limit)];
    }

    const [books] = await pool.query(query, params);

    res.json({
      success: true,
      data: books
    });
  } catch (error) {
    console.error('获取推荐图书错误:', error);
    res.status(500).json({
      success: false,
      message: '获取推荐图书失败',
      error: error.message
    });
  }
};

// 获取所有图书（支持分页、搜索、分类筛选）
exports.getAllBooks = async (req, res) => {
  try {
    const { page = 1, limit = 12, keyword = '', category_id = '', sort = 'created_at', order = 'DESC' } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT b.*, c.name as category_name
      FROM books b
      LEFT JOIN categories c ON b.category_id = c.id
      WHERE b.status = 1
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM books b WHERE b.status = 1';
    const params = [];
    const countParams = [];

    // 关键词搜索
    if (keyword) {
      query += ' AND (b.title LIKE ? OR b.author LIKE ? OR b.publisher LIKE ?)';
      countQuery += ' AND (b.title LIKE ? OR b.author LIKE ? OR b.publisher LIKE ?)';
      const searchTerm = `%${keyword}%`;
      params.push(searchTerm, searchTerm, searchTerm);
      countParams.push(searchTerm, searchTerm, searchTerm);
    }

    // 分类筛选
    if (category_id) {
      query += ' AND b.category_id = ?';
      countQuery += ' AND b.category_id = ?';
      params.push(category_id);
      countParams.push(category_id);
    }

    // 排序
    const allowedSorts = ['created_at', 'price', 'sales', 'title'];
    const sortField = allowedSorts.includes(sort) ? sort : 'created_at';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    query += ` ORDER BY b.${sortField} ${sortOrder} LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const [books] = await pool.query(query, params);
    const [countResult] = await pool.query(countQuery, countParams);

    res.json({
      success: true,
      data: {
        books,
        total: countResult[0].total,
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('获取图书列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取图书列表失败',
      error: error.message
    });
  }
};

// 获取图书详情
exports.getBookById = async (req, res) => {
  try {
    const { id } = req.params;

    const [books] = await pool.query(
      `SELECT b.*, c.name as category_name
       FROM books b
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE b.id = ?`,
      [id]
    );

    if (books.length === 0) {
      return res.status(404).json({
        success: false,
        message: '图书不存在'
      });
    }

    res.json({
      success: true,
      data: books[0]
    });
  } catch (error) {
    console.error('获取图书详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取图书详情失败',
      error: error.message
    });
  }
};

// 创建图书（管理员）
exports.createBook = async (req, res) => {
  try {
    const {
      title,
      author,
      publisher,
      isbn,
      category_id,
      price,
      stock,
      cover_image,
      description,
      publish_date,
      pages
    } = req.body;

    // 验证必填字段
    if (!title || !author || !price) {
      return res.status(400).json({
        success: false,
        message: '书名、作者和价格为必填项'
      });
    }

    // 检查 ISBN 是否已存在
    if (isbn) {
      const [existingBooks] = await pool.query(
        'SELECT id FROM books WHERE isbn = ?',
        [isbn]
      );

      if (existingBooks.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'ISBN已存在'
        });
      }
    }

    // 插入图书
    const [result] = await pool.query(
      `INSERT INTO books (title, author, publisher, isbn, category_id, price, stock,
       cover_image, description, publish_date, pages)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        author,
        publisher || null,
        isbn || null,
        category_id || null,
        price,
        stock || 0,
        cover_image || null,
        description || null,
        publish_date || null,
        pages || null
      ]
    );

    res.status(201).json({
      success: true,
      message: '图书创建成功',
      data: {
        id: result.insertId
      }
    });
  } catch (error) {
    console.error('创建图书错误:', error);
    res.status(500).json({
      success: false,
      message: '创建图书失败',
      error: error.message
    });
  }
};

// 更新图书（管理员）
exports.updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      author,
      publisher,
      isbn,
      category_id,
      price,
      stock,
      cover_image,
      description,
      publish_date,
      pages,
      status
    } = req.body;

    // 检查图书是否存在
    const [existingBooks] = await pool.query('SELECT id FROM books WHERE id = ?', [id]);
    if (existingBooks.length === 0) {
      return res.status(404).json({
        success: false,
        message: '图书不存在'
      });
    }

    // 检查 ISBN 是否被其他图书使用
    if (isbn) {
      const [duplicateBooks] = await pool.query(
        'SELECT id FROM books WHERE isbn = ? AND id != ?',
        [isbn, id]
      );

      if (duplicateBooks.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'ISBN已被其他图书使用'
        });
      }
    }

    // 更新图书
    await pool.query(
      `UPDATE books SET
       title = ?, author = ?, publisher = ?, isbn = ?, category_id = ?,
       price = ?, stock = ?, cover_image = ?, description = ?,
       publish_date = ?, pages = ?, status = ?
       WHERE id = ?`,
      [
        title,
        author,
        publisher || null,
        isbn || null,
        category_id || null,
        price,
        stock,
        cover_image || null,
        description || null,
        publish_date || null,
        pages || null,
        status !== undefined ? status : 1,
        id
      ]
    );

    res.json({
      success: true,
      message: '图书更新成功'
    });
  } catch (error) {
    console.error('更新图书错误:', error);
    res.status(500).json({
      success: false,
      message: '更新图书失败',
      error: error.message
    });
  }
};

// 删除图书（管理员）
exports.deleteBook = async (req, res) => {
  try {
    const { id } = req.params;

    // 检查图书是否存在
    const [existingBooks] = await pool.query('SELECT id FROM books WHERE id = ?', [id]);
    if (existingBooks.length === 0) {
      return res.status(404).json({
        success: false,
        message: '图书不存在'
      });
    }

    // 软删除：将状态设为0
    await pool.query('UPDATE books SET status = 0 WHERE id = ?', [id]);

    res.json({
      success: true,
      message: '图书删除成功'
    });
  } catch (error) {
    console.error('删除图书错误:', error);
    res.status(500).json({
      success: false,
      message: '删除图书失败',
      error: error.message
    });
  }
};

// 获取所有分类
exports.getAllCategories = async (req, res) => {
  try {
    const [categories] = await pool.query(
      'SELECT * FROM categories WHERE status = 1 ORDER BY sort_order ASC, id ASC'
    );

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('获取分类列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取分类列表失败',
      error: error.message
    });
  }
};

// 创建分类（管理员）
exports.createCategory = async (req, res) => {
  try {
    const { name, description, sort_order } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: '分类名称为必填项'
      });
    }

    // 检查分类名是否已存在
    const [existingCategories] = await pool.query(
      'SELECT id FROM categories WHERE name = ?',
      [name]
    );

    if (existingCategories.length > 0) {
      return res.status(400).json({
        success: false,
        message: '分类名称已存在'
      });
    }

    const [result] = await pool.query(
      'INSERT INTO categories (name, description, sort_order) VALUES (?, ?, ?)',
      [name, description || null, sort_order || 0]
    );

    res.status(201).json({
      success: true,
      message: '分类创建成功',
      data: {
        id: result.insertId
      }
    });
  } catch (error) {
    console.error('创建分类错误:', error);
    res.status(500).json({
      success: false,
      message: '创建分类失败',
      error: error.message
    });
  }
};

// 更新分类（管理员）
exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, sort_order, status } = req.body;

    // 检查分类是否存在
    const [existingCategories] = await pool.query(
      'SELECT id FROM categories WHERE id = ?',
      [id]
    );

    if (existingCategories.length === 0) {
      return res.status(404).json({
        success: false,
        message: '分类不存在'
      });
    }

    // 检查分类名是否被其他分类使用
    if (name) {
      const [duplicateCategories] = await pool.query(
        'SELECT id FROM categories WHERE name = ? AND id != ?',
        [name, id]
      );

      if (duplicateCategories.length > 0) {
        return res.status(400).json({
          success: false,
          message: '分类名称已被使用'
        });
      }
    }

    await pool.query(
      'UPDATE categories SET name = ?, description = ?, sort_order = ?, status = ? WHERE id = ?',
      [name, description || null, sort_order || 0, status !== undefined ? status : 1, id]
    );

    res.json({
      success: true,
      message: '分类更新成功'
    });
  } catch (error) {
    console.error('更新分类错误:', error);
    res.status(500).json({
      success: false,
      message: '更新分类失败',
      error: error.message
    });
  }
};

// 删除分类（管理员）
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // 检查分类是否存在
    const [existingCategories] = await pool.query(
      'SELECT id FROM categories WHERE id = ?',
      [id]
    );

    if (existingCategories.length === 0) {
      return res.status(404).json({
        success: false,
        message: '分类不存在'
      });
    }

    // 检查是否有图书使用此分类
    const [booksInCategory] = await pool.query(
      'SELECT id FROM books WHERE category_id = ?',
      [id]
    );

    if (booksInCategory.length > 0) {
      return res.status(400).json({
        success: false,
        message: '该分类下还有图书，无法删除'
      });
    }

    // 软删除
    await pool.query('UPDATE categories SET status = 0 WHERE id = ?', [id]);

    res.json({
      success: true,
      message: '分类删除成功'
    });
  } catch (error) {
    console.error('删除分类错误:', error);
    res.status(500).json({
      success: false,
      message: '删除分类失败',
      error: error.message
    });
  }
};
