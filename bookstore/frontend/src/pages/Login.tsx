import React, { useState } from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined, HomeOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { userService } from '../services/api';
import { navigateWithTransition, navigateWithViewTransition } from '../utils/transition';
import '../components/TransitionScreen.css';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      const response: any = await userService.login(values);
      // Node.js backend returns { success, message, data: { token, user } }
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      message.success('登录成功');

      // 管理员直接跳转
      if (user.role === 'admin') {
        navigate('/admin');
        return;
      }

      // 普通用户显示过渡动画
      navigateWithTransition(navigate, '/', '欢迎回来');
    } catch (error: any) {
      message.error(error.response?.data?.message || '登录失败');
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      padding: '20px',
      position: 'relative',
      viewTransitionName: 'login-page'
    } as React.CSSProperties}>
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.3)',
        zIndex: 0
      }} />
      <Card
        title={<div style={{ textAlign: 'center', fontSize: window.innerWidth <= 768 ? '20px' : '24px', fontWeight: 'bold', color: '#fff' }}>📚 在线书店登录</div>}
        style={{
          width: '100%',
          maxWidth: 400,
          background: 'rgba(30, 30, 30, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          position: 'relative',
          zIndex: 1,
          color: '#fff'
        }}
        headStyle={{ background: 'transparent', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
        bodyStyle={{ background: 'transparent' }}
        extra={
          <Button
            type="link"
            icon={<HomeOutlined />}
            onClick={() => navigateWithTransition(navigate, '/', '返回首页')}
            style={{ color: '#667eea' }}
          >
            {window.innerWidth > 768 ? '返回首页' : '首页'}
          </Button>
        }
      >
        <Form
          name="login"
          onFinish={onFinish}
          autoComplete="off"
          size="large"
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="用户名" />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="密码" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              登录
            </Button>
          </Form.Item>

          <div style={{ textAlign: 'center', color: '#fff' }}>
            还没有账号？ <Link to="/register" style={{ color: '#1890ff' }}>立即注册</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default Login;
