export interface User {
  id: number;
  username: string;
  email: string;
  phone?: string;
  real_name?: string;
  address?: string;
  role: 'user' | 'admin';
  created_at: string;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  publisher?: string;
  isbn?: string;
  category_id?: number;
  category_name?: string;
  price: number;
  stock: number;
  cover_image?: string;
  description?: string;
  publish_date?: string;
  pages?: number;
  status: number;
  sales: number;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  sort_order: number;
  status: number;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: number;
  book_id: number;
  quantity: number;
  title: string;
  author: string;
  price: number;
  cover_image?: string;
  stock: number;
  created_at: string;
}

export interface Order {
  id: number;
  order_no: string;
  user_id: number;
  total_amount: number;
  status: 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled';
  receiver_name: string;
  receiver_phone: string;
  receiver_address: string;
  remark?: string;
  payment_method?: string;
  payment_time?: string;
  ship_time?: string;
  shipping_company?: string;
  tracking_number?: string;
  complete_time?: string;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  book_id: number;
  book_title: string;
  book_price: number;
  quantity: number;
  subtotal: number;
  created_at: string;
}

export interface Review {
  id: number;
  book_id: number;
  user_id: number;
  order_id: number;
  rating: number;
  content?: string;
  username?: string;
  real_name?: string;
  book_title?: string;
  cover_image?: string;
  created_at: string;
  updated_at: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}
