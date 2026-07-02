import React from 'react';
import { Layout, Avatar, Dropdown } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  HomeOutlined,
  ShoppingCartOutlined,
  ShoppingOutlined,
  UserOutlined,
  LogoutOutlined,
  DashboardOutlined,
  HeartOutlined,
  SearchOutlined,
  FilterOutlined,
  CheckOutlined
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { navigateWithTransition, navigateWithViewTransition } from '../utils/transition';
import '../components/TransitionScreen.css';
import '../styles/modern-header.css';

const { Header, Content, Footer } = Layout;

const UserLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [cartCount] = React.useState(0);
  const [headerVisible, setHeaderVisible] = React.useState(true);
  const [lastScrollY, setLastScrollY] = React.useState(0);
  const [activeIndicator, setActiveIndicator] = React.useState({ left: 0, width: 0 });
  const [categories, setCategories] = React.useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = React.useState<number | null>(null);

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  // 获取分类列表
  React.useEffect(() => {
    const fetchCategories = async () => {
      try {
        const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
        const response = await fetch(`${baseURL}/api/books/categories/list`);
        const data = await response.json();
        setCategories(data.data || []);
      } catch (error) {
        console.error('获取分类失败:', error);
      }
    };
    fetchCategories();
  }, []);

  // 监听 URL 变化更新筛选状态
  React.useEffect(() => {
    const filterType = new URLSearchParams(location.search).get('filter');
    const filterId = new URLSearchParams(location.search).get('id');

    if (filterType === 'category' && filterId) {
      setSelectedCategory(parseInt(filterId));
    } else if (filterType === 'all' || filterType === 'sort') {
      setSelectedCategory(null);
    }
  }, [location.search]);

  // 监听滚动事件 - 向下隐藏，向上显示
  React.useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY < 10) {
        // 在顶部时始终显示
        setHeaderVisible(true);
      } else if (currentScrollY > lastScrollY) {
        // 向下滚动 - 隐藏
        setHeaderVisible(false);
      } else {
        // 向上滚动 - 显示
        setHeaderVisible(true);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  // 更新活跃指示器位置
  React.useEffect(() => {
    const updateIndicator = () => {
      const activeItem = document.querySelector('.modern-nav-item.active') as HTMLElement;
      if (activeItem) {
        const rect = activeItem.getBoundingClientRect();
        const headerRect = document.querySelector('.modern-header')?.getBoundingClientRect();
        if (headerRect) {
          setActiveIndicator({
            left: rect.left - headerRect.left,
            width: rect.width
          });
        }
      }
    };

    // 延迟执行以确保 DOM 已更新
    setTimeout(updateIndicator, 50);
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigateWithTransition(navigate, '/', '再见');
  };

  // 判断是否从首页导航到其他页面
  const handleNavigation = (path: string) => {
    const isFromHome = location.pathname === '/';
    const isToHome = path === '/';

    if (isFromHome && !isToHome) {
      // 从首页到其他页面：向下
      navigateWithViewTransition(navigate, path, 'down');
    } else if (!isFromHome && isToHome) {
      // 从其他页面回首页：向上
      navigateWithViewTransition(navigate, path, 'up');
    } else if (!isFromHome && !isToHome) {
      // 其他页面之间：向下
      navigateWithViewTransition(navigate, path, 'down');
    } else {
      // 其他情况直接导航
      navigate(path);
    }
  };

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心',
      onClick: () => handleNavigation('/profile'),
      style: { color: '#b0b0b0' }
    },
    {
      key: 'orders',
      icon: <ShoppingOutlined />,
      label: '我的订单',
      onClick: () => handleNavigation('/orders'),
      style: { color: '#b0b0b0' }
    },
    {
      key: 'favorites',
      icon: <HeartOutlined />,
      label: '我的收藏',
      onClick: () => handleNavigation('/favorites'),
      style: { color: '#b0b0b0' }
    },
    user?.role === 'admin' ? {
      key: 'admin',
      icon: <DashboardOutlined />,
      label: '管理后台',
      onClick: () => navigate('/admin'),
      style: { color: '#b0b0b0' }
    } : null,
    {
      type: 'divider'
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
      style: { color: '#e91e63' }
    }
  ].filter(Boolean);

  // 导航菜单项配置
  const navItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: '首页',
      active: location.pathname === '/'
    },
    {
      key: '/favorites',
      icon: <HeartOutlined />,
      label: '我的收藏',
      active: location.pathname === '/favorites'
    },
    {
      key: '/orders',
      icon: <ShoppingOutlined />,
      label: '我的订单',
      active: location.pathname === '/orders'
    }
  ];

  // 分类菜单
  const categoryMenuItems: MenuProps['items'] = [
    {
      key: 'all',
      label: '全部分类',
      onClick: () => {
        setSelectedCategory(null);
        navigate('/?filter=all');
      }
    },
    {
      type: 'divider'
    },
    ...categories.map((cat) => ({
      key: `category-${cat.id}`,
      label: cat.name,
      onClick: () => {
        setSelectedCategory(cat.id);
        navigate(`/?filter=category&id=${cat.id}`);
      }
    })),
    {
      type: 'divider'
    },
    {
      key: 'sort-latest',
      label: '📅 最新上架',
      onClick: () => {
        setSelectedCategory(null);
        navigate('/?filter=sort&type=created_at');
      }
    },
    {
      key: 'sort-sales',
      label: '🔥 销量最高',
      onClick: () => {
        setSelectedCategory(null);
        navigate('/?filter=sort&type=sales');
      }
    },
    {
      key: 'sort-price',
      label: '💰 价格排序',
      onClick: () => {
        setSelectedCategory(null);
        navigate('/?filter=sort&type=price');
      }
    }
  ];

  return (
    <Layout style={{ minHeight: '100vh', position: 'relative', zIndex: 1, background: 'transparent' }}>
      <Header
        className={`modern-header ${headerVisible ? 'visible' : 'hidden'}`}
        style={{ padding: 0, height: 'auto', lineHeight: 'normal' }}
      >
        {/* 活跃指示器 */}
        <div
          className="header-top-bar"
          style={{
            left: `${activeIndicator.left}px`,
            width: `${activeIndicator.width}px`
          }}
        />

        {/* Logo */}
        <div className="modern-logo" onClick={() => handleNavigation('/')}>
          <span className="logo-icon">📚</span>
          <span>{window.innerWidth <= 768 ? '书店' : '在线书店'}</span>
        </div>

        {/* 导航菜单 */}
        <nav className="modern-nav-menu">
          {navItems.map((item) => (
            <div
              key={item.key}
              className={`modern-nav-item ${item.active ? 'active' : ''}`}
              onClick={() => handleNavigation(item.key)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </nav>

        {/* 右侧区域 */}
        <div className="header-right">
          {/* 购物车 */}
          <div className="modern-nav-item cart-badge-wrapper" onClick={() => handleNavigation('/cart')}>
            <span className="nav-icon">
              <ShoppingCartOutlined />
            </span>
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </div>

          {/* 分类筛选按钮 */}
          <Dropdown
            menu={{ items: categoryMenuItems }}
            placement="bottomRight"
            trigger={['click']}
            dropdownRender={(menu) => (
              <div style={{
                background: 'rgba(30, 30, 35, 0.98)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '12px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                overflow: 'hidden',
                minWidth: '160px'
              }}>
                {menu}
              </div>
            )}
          >
            <div className="filter-button">
              <FilterOutlined style={{ fontSize: 18 }} />
              {selectedCategory && (
                <span className="filter-active-badge">
                  <CheckOutlined style={{ fontSize: 10 }} />
                </span>
              )}
            </div>
          </Dropdown>

          {/* 搜索按钮 */}
          <div className="search-button" onClick={() => handleNavigation('/search')}>
            <SearchOutlined style={{ fontSize: 18 }} />
          </div>

          {/* 用户区域 */}
          {user ? (
            <Dropdown
              menu={{ items: userMenuItems }}
              placement="bottomRight"
              dropdownRender={(menu) => (
                <div style={{
                  background: 'rgba(30, 30, 35, 0.98)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                  overflow: 'hidden'
                }}>
                  {menu}
                </div>
              )}
            >
              <div className="user-avatar-wrapper">
                <Avatar
                  icon={<UserOutlined />}
                  className="user-avatar"
                  style={{ background: 'linear-gradient(135deg, #e91e63 0%, #f06292 100%)' }}
                />
                {window.innerWidth > 768 && <span className="user-name">{user.username}</span>}
              </div>
            </Dropdown>
          ) : (
            <div
              className="modern-nav-item"
              onClick={() => navigateWithTransition(navigate, '/login', '请先登录')}
              style={{ cursor: 'pointer' }}
            >
              登录
            </div>
          )}
        </div>
      </Header>
      <Content style={{ padding: window.innerWidth <= 768 ? '12px 16px' : '24px 50px', marginTop: '70px', position: 'relative', zIndex: 1, background: 'transparent', viewTransitionName: 'page-content' } as React.CSSProperties}>
        <Outlet />
      </Content>
      <Footer style={{ textAlign: 'center', padding: window.innerWidth <= 768 ? '12px' : '24px 50px', position: 'relative', zIndex: 1, background: 'transparent', color: '#fff' }}>
        在线书店 ©2026
      </Footer>
    </Layout>
  );
};

export default UserLayout;
