import api from '../utils/api';

// 用户相关接口
export const userService = {
  // 注册
  register: (data: { username: string; password: string; email: string; phone?: string; real_name?: string }) => {
    return api.post('/api/users/register', data);
  },

  // 登录
  login: (data: { username: string; password: string }) => {
    return api.post('/api/users/login', data);
  },

  // 获取当前用户信息
  getCurrentUser: () => {
    return api.get('/api/users/profile');
  },

  // 更新用户信息
  updateProfile: (data: { email?: string; phone?: string; real_name?: string; address?: string }) => {
    return api.put('/api/users/profile', data);
  },

  // 修改密码
  changePassword: (data: { old_password: string; new_password: string }) => {
    return api.put('/api/users/password', data);
  },

  // 获取所有用户（管理员）
  getAllUsers: (params: { page?: number; limit?: number; keyword?: string }) => {
    return api.get('/api/users', { params });
  },

  // 更新用户状态（管理员）
  updateUserStatus: (id: number, status: number) => {
    return api.put(`/api/users/${id}/status`, { status });
  }
};

// 图书相关接口
export const bookService = {
  // 获取图书列表
  getBooks: (params: { page?: number; limit?: number; keyword?: string; category_id?: string; sort?: string; order?: string }) => {
    return api.get('/api/books', { params });
  },

  // 获取推荐图书
  getRecommendedBooks: (params?: { book_id?: number; limit?: number }) => {
    return api.get('/api/books/recommended', { params });
  },

  // 获取图书详情
  getBookById: (id: number) => {
    return api.get(`/api/books/${id}`);
  },

  // 创建图书（管理员）
  createBook: (data: any) => {
    return api.post('/api/books', data);
  },

  // 更新图书（管理员）
  updateBook: (id: number, data: any) => {
    return api.put(`/api/books/${id}`, data);
  },

  // 删除图书（管理员）
  deleteBook: (id: number) => {
    return api.delete(`/api/books/${id}`);
  },

  // 获取分类列表
  getCategories: () => {
    return api.get('/api/books/categories/list');
  },

  // 创建分类（管理员）
  createCategory: (data: { name: string; description?: string; sort_order?: number }) => {
    return api.post('/api/books/categories', data);
  },

  // 更新分类（管理员）
  updateCategory: (id: number, data: any) => {
    return api.put(`/api/books/categories/${id}`, data);
  },

  // 删除分类（管理员）
  deleteCategory: (id: number) => {
    return api.delete(`/api/books/categories/${id}`);
  }
};

// 购物车相关接口
export const cartService = {
  // 获取购物车
  getCart: () => {
    return api.get('/api/cart');
  },

  // 添加到购物车
  addToCart: (data: { book_id: number; quantity?: number }) => {
    return api.post('/api/cart', data);
  },

  // 更新购物车商品数量
  updateCartItem: (id: number, quantity: number) => {
    return api.put(`/api/cart/${id}`, { quantity });
  },

  // 删除购物车商品
  removeFromCart: (id: number) => {
    return api.delete(`/api/cart/${id}`);
  },

  // 清空购物车
  clearCart: () => {
    return api.delete('/api/cart');
  }
};

// 订单相关接口
export const orderService = {
  // 创建订单
  createOrder: (data: {
    receiver_name: string;
    receiver_phone: string;
    receiver_address: string;
    remark?: string;
    payment_method?: string;
    cart_item_ids: number[];
  }) => {
    return api.post('/api/orders', data);
  },

  // 获取用户订单列表
  getUserOrders: (params: { page?: number; limit?: number; status?: string }) => {
    return api.get('/api/orders/my', { params });
  },

  // 获取订单详情
  getOrderDetail: (id: number) => {
    return api.get(`/api/orders/${id}`);
  },

  // 取消订单
  cancelOrder: (id: number) => {
    return api.put(`/api/orders/${id}/cancel`);
  },

  // 获取所有订单（管理员）
  getAllOrders: (params: { page?: number; limit?: number; status?: string; keyword?: string }) => {
    return api.get('/api/orders', { params });
  },

  // 获取订单详情（管理员）
  getAdminOrderDetail: (id: number) => {
    return api.get(`/api/orders/${id}`);
  },

  // 更新订单状态（管理员）
  updateOrderStatus: (id: number, status: string) => {
    return api.put(`/api/orders/${id}/status`, { status });
  }
};

// 评论相关接口
export const reviewService = {
  // 创建评论
  createReview: (data: { book_id: number; rating: number; content?: string }) => {
    return api.post('/api/reviews', data);
  },

  // 获取图书的评论列表
  getBookReviews: (bookId: number, params?: { page?: number; limit?: number }) => {
    return api.get(`/api/reviews/book/${bookId}`, { params });
  },

  // 获取用户的评论列表
  getUserReviews: (params?: { page?: number; limit?: number }) => {
    return api.get('/api/reviews/user', { params });
  },

  // 删除评论
  deleteReview: (id: number) => {
    return api.delete(`/api/reviews/${id}`);
  }
};

// 收藏相关接口
export const favoriteService = {
  // 添加收藏
  addFavorite: (book_id: number) => {
    return api.post('/api/favorites', { book_id });
  },

  // 取消收藏
  removeFavorite: (book_id: number) => {
    return api.delete(`/api/favorites/book/${book_id}`);
  },

  // 获取用户收藏列表
  getUserFavorites: (params?: { page?: number; limit?: number }) => {
    return api.get('/api/favorites', { params });
  },

  // 检查是否已收藏
  checkFavorite: (book_id: number) => {
    return api.get(`/api/favorites/check/${book_id}`);
  }
};

// 管理端相关接口
export const adminService = {
  // 获取统计数据
  getDashboardStats: () => {
    return api.get('/api/admin/dashboard');
  }
};
