import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import UserLayout from './components/UserLayout';
import AdminLayout from './components/AdminLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import BookDetail from './pages/BookDetail';
import Cart from './pages/Cart';
import CreateOrder from './pages/CreateOrder';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Payment from './pages/Payment';
import Profile from './pages/Profile';
import Favorites from './pages/Favorites';
import Search from './pages/Search';
import AdminBooks from './pages/admin/Books';
import AdminCategories from './pages/admin/Categories';
import AdminOrders from './pages/admin/Orders';
import AdminUsers from './pages/admin/Users';
import AdminDashboard from './pages/admin/Dashboard';
import { navigateWithTransition } from './utils/transition';
import './components/TransitionScreen.css';

// 路由守卫
const PrivateRoute: React.FC<{ children: React.ReactElement; requireAdmin?: boolean }> = ({
  children,
  requireAdmin = false
}) => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');

  useEffect(() => {
    if (!token) {
      navigateWithTransition(navigate, '/login', '请先登录');
      return;
    }

    if (requireAdmin && userStr) {
      const user = JSON.parse(userStr);
      if (user.role !== 'admin') {
        navigate('/', { replace: true });
      }
    }
  }, [token, userStr, requireAdmin, navigate]);

  if (!token) {
    return null;
  }

  if (requireAdmin && userStr) {
    const user = JSON.parse(userStr);
    if (user.role !== 'admin') {
      return <Navigate to="/" replace />;
    }
  }

  return children;
};

const App: React.FC = () => {
  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY;
      document.body.style.backgroundPositionY = `${scrolled * 0.5}px`;
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <ConfigProvider locale={zhCN}>
      <Router>
        <Routes>
          {/* 公开路由 */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* 用户前台路由 */}
          <Route path="/" element={<UserLayout />}>
            <Route index element={<Home />} />
            <Route path="books/:id" element={<BookDetail />} />
            <Route path="search" element={<Search />} />
            <Route path="cart" element={
              <PrivateRoute>
                <Cart />
              </PrivateRoute>
            } />
            <Route path="orders/create" element={
              <PrivateRoute>
                <CreateOrder />
              </PrivateRoute>
            } />
            <Route path="orders" element={
              <PrivateRoute>
                <Orders />
              </PrivateRoute>
            } />
            <Route path="orders/:id" element={
              <PrivateRoute>
                <OrderDetail />
              </PrivateRoute>
            } />
            <Route path="payment/:id" element={
              <PrivateRoute>
                <Payment />
              </PrivateRoute>
            } />
            <Route path="profile" element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            } />
            <Route path="favorites" element={
              <PrivateRoute>
                <Favorites />
              </PrivateRoute>
            } />
          </Route>

          {/* 管理后台路由 */}
          <Route path="/admin" element={
            <PrivateRoute requireAdmin>
              <AdminLayout />
            </PrivateRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="books" element={<AdminBooks />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="users" element={<AdminUsers />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ConfigProvider>
  );
};

export default App;
