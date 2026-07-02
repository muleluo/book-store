import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, message, Tabs } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, HomeOutlined } from '@ant-design/icons';
import { userService } from '../services/api';
import type { User } from '../types';

const { TextArea } = Input;

const Profile: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [form] = Form.useForm();
  const [passwordForm] = Form.useForm();

  useEffect(() => {
    fetchUserInfo();
  }, []);

  const fetchUserInfo = async () => {
    try {
      const response: any = await userService.getCurrentUser();
      // Node.js backend returns { success, data: user }
      setUser(response.data);
      form.setFieldsValue(response.data);
    } catch (error) {
      message.error('获取用户信息失败');
    }
  };

  const handleUpdateProfile = async (values: any) => {
    setLoading(true);
    try {
      await userService.updateProfile(values);
      message.success('更新成功');
      fetchUserInfo();
    } catch (error: any) {
      message.error(error.response?.data?.message || '更新失败');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (values: any) => {
    setPasswordLoading(true);
    try {
      await userService.changePassword({
        old_password: values.oldPassword,
        new_password: values.newPassword
      });
      message.success('密码修改成功');
      passwordForm.resetFields();
    } catch (error: any) {
      message.error(error.response?.data?.message || '修改密码失败');
    } finally {
      setPasswordLoading(false);
    }
  };

  const items = [
    {
      key: 'profile',
      label: '个人信息',
      children: (
        <Form
          form={form}
          layout="vertical"
          onFinish={handleUpdateProfile}
          style={{ maxWidth: 600 }}
        >
          <Form.Item label={<span style={{ color: '#fff' }}>用户名</span>}>
            <Input value={user?.username} disabled prefix={<UserOutlined />} />
          </Form.Item>

          <Form.Item
            label={<span style={{ color: '#fff' }}>邮箱</span>}
            name="email"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' }
            ]}
          >
            <Input prefix={<MailOutlined />} />
          </Form.Item>

          <Form.Item
            label={<span style={{ color: '#fff' }}>手机号</span>}
            name="phone"
          >
            <Input prefix={<PhoneOutlined />} />
          </Form.Item>

          <Form.Item
            label={<span style={{ color: '#fff' }}>真实姓名</span>}
            name="real_name"
          >
            <Input />
          </Form.Item>

          <Form.Item
            label={<span style={{ color: '#fff' }}>收货地址</span>}
            name="address"
          >
            <TextArea rows={3} prefix={<HomeOutlined />} />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              保存修改
            </Button>
          </Form.Item>
        </Form>
      )
    },
    {
      key: 'password',
      label: '修改密码',
      children: (
        <Form
          form={passwordForm}
          layout="vertical"
          onFinish={handleChangePassword}
          style={{ maxWidth: 600 }}
        >
          <Form.Item
            label={<span style={{ color: '#fff' }}>旧密码</span>}
            name="oldPassword"
            rules={[{ required: true, message: '请输入旧密码' }]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item
            label={<span style={{ color: '#fff' }}>新密码</span>}
            name="newPassword"
            rules={[
              { required: true, message: '请输入新密码' },
              { min: 6, message: '密码至少6个字符' }
            ]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item
            label={<span style={{ color: '#fff' }}>确认新密码</span>}
            name="confirmPassword"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: '请确认新密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'));
                },
              }),
            ]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={passwordLoading}>
              修改密码
            </Button>
          </Form.Item>
        </Form>
      )
    }
  ];

  return (
    <Card
      title={<span style={{ color: '#fff' }}>个人中心</span>}
      style={{
        background: 'rgba(30, 30, 30, 0.85)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        color: '#fff'
      }}
      headStyle={{ background: 'transparent', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
      bodyStyle={{ background: 'transparent' }}
    >
      <Tabs items={items} />
    </Card>
  );
};

export default Profile;
