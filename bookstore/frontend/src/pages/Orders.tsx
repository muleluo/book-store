import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Space, Select } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../services/api';
import type { Order } from '../types';
import type { ColumnsType } from 'antd/es/table';

const { Option } = Select;

const statusMap: Record<string, { text: string; color: string }> = {
  pending: { text: '待支付', color: 'orange' },
  paid: { text: '已支付', color: 'blue' },
  shipped: { text: '已发货', color: 'cyan' },
  completed: { text: '已完成', color: 'green' },
  cancelled: { text: '已取消', color: 'red' }
};

const Orders: React.FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');

  useEffect(() => {
    fetchOrders();
  }, [page, status]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response: any = await orderService.getUserOrders({
        page,
        limit: 10,
        status
      });
      setOrders(response.data.orders || []);
      setTotal(response.data.total || 0);
    } catch (error) {
      console.error('获取订单失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnsType<any> = [
    {
      title: '订单号',
      dataIndex: 'order_no',
      key: 'order_no',
      width: 200,
      render: (text) => text || '-'
    },
    {
      title: '订单金额',
      dataIndex: 'total_amount',
      key: 'total_amount',
      width: 120,
      render: (amount) => <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>¥{amount || 0}</span>
    },
    {
      title: '订单状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => (
        <Tag color={statusMap[status]?.color || 'default'}>{statusMap[status]?.text || status}</Tag>
      )
    },
    {
      title: '收货人',
      dataIndex: 'receiver_name',
      key: 'receiver_name',
      width: 100,
      render: (text) => text || '-'
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (time) => time ? new Date(time).toLocaleString('zh-CN') : '-'
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space>
          {record.status === 'pending' && (
            <Button
              type="primary"
              size="small"
              onClick={() => navigate(`/payment/${record.id}`)}
            >
              去支付
            </Button>
          )}
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/orders/${record.id}`)}
          >
            查看详情
          </Button>
        </Space>
      )
    }
  ];

  return (
    <div className="page-transition">
      <Card
        title={<span style={{ color: '#fff' }}>我的订单</span>}
        style={{
          background: 'rgba(30, 30, 30, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          color: '#fff'
        }}
        headStyle={{ background: 'transparent', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
        bodyStyle={{ background: 'transparent' }}
        extra={
          <Select
            placeholder="订单状态"
            allowClear
            style={{ width: 150 }}
            onChange={(val) => {
              setStatus(val || '');
              setPage(1);
            }}
            className="dark-select"
            popupClassName="dark-select-dropdown"
          >
            <Option value="pending">待支付</Option>
            <Option value="paid">已支付</Option>
            <Option value="shipped">已发货</Option>
            <Option value="completed">已完成</Option>
            <Option value="cancelled">已取消</Option>
          </Select>
        }
      >
        <Table
          columns={columns}
          dataSource={orders}
          rowKey="id"
          loading={loading}
          className="dark-table"
          style={{ background: 'transparent' }}
          pagination={{
            current: page,
            total,
            pageSize: 10,
            onChange: setPage,
            showTotal: (total) => `共 ${total} 条`
          }}
        />
      </Card>
    </div>
  );
};

export default Orders;
