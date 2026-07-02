import React, { useState, useEffect } from 'react';
import { Table, Tag, Button, Space, message, Switch } from 'antd';
import { userService } from '../../services/api';
import type { User } from '../../types';
import type { ColumnsType } from 'antd/es/table';

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchUsers();
  }, [page]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response: any = await userService.getAllUsers({ page, limit: 10 });
      console.log('用户列表数据:', response);
      setUsers(response.data.users || []);
      setTotal(response.data.total || 0);
    } catch (error) {
      message.error('获取用户列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId: number, currentStatus: number) => {
    try {
      const newStatus = currentStatus === 1 ? 0 : 1;
      await userService.updateUserStatus(userId, newStatus);
      message.success('用户状态更新成功');
      fetchUsers();
    } catch (error: any) {
      message.error(error.response?.data?.message || '更新失败');
    }
  };

  const columns: ColumnsType<User> = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '用户名', dataIndex: 'username', key: 'username', width: 120 },
    { title: '邮箱', dataIndex: 'email', key: 'email', width: 200 },
    { title: '真实姓名', dataIndex: 'real_name', key: 'real_name', width: 100 },
    { title: '手机号', dataIndex: 'phone', key: 'phone', width: 120 },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 80,
      render: (role) => (
        <Tag color={role === 'admin' ? 'red' : 'blue'}>
          {role === 'admin' ? '管理员' : '用户'}
        </Tag>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status) => (
        <Tag color={status === 1 ? 'green' : 'red'}>
          {status === 1 ? '正常' : '禁用'}
        </Tag>
      )
    },
    {
      title: '注册时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 160,
      render: (time) => new Date(time).toLocaleString('zh-CN')
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space>
          {record.role !== 'admin' && (
            <Switch
              checked={record.status === 1}
              onChange={() => handleToggleStatus(record.id, record.status)}
              checkedChildren="启用"
              unCheckedChildren="禁用"
            />
          )}
        </Space>
      )
    }
  ];

  return (
    <div>
      <Table
        columns={columns}
        dataSource={users}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          total,
          pageSize: 10,
          onChange: setPage,
          showTotal: (total) => `共 ${total} 条`
        }}
      />
    </div>
  );
};

export default AdminUsers;
