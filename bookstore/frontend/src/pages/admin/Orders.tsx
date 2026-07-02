import React, { useState, useEffect } from 'react';
import { Table, Tag, Button, Space, Select, message, Modal, Descriptions } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import { orderService } from '../../services/api';
import type { Order, OrderItem } from '../../types';
import type { ColumnsType } from 'antd/es/table';

const { Option } = Select;

const statusMap: Record<string, { text: string; color: string }> = {
  pending: { text: '待支付', color: 'orange' },
  paid: { text: '已支付', color: 'blue' },
  shipped: { text: '已发货', color: 'cyan' },
  completed: { text: '已完成', color: 'green' },
  cancelled: { text: '已取消', color: 'red' }
};

const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);

  useEffect(() => {
    fetchOrders();
  }, [page, status]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response: any = await orderService.getAllOrders({
        page,
        limit: 10,
        status
      });
      setOrders(response.data.orders || []);
      setTotal(response.data.total || 0);
    } catch (error) {
      message.error('获取订单列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = async (order: Order) => {
    try {
      const response: any = await orderService.getAdminOrderDetail(order.id);
      setSelectedOrder(response.data.order);
      setOrderItems(response.data.items || []);
      setDetailVisible(true);
    } catch (error) {
      console.error('获取订单详情错误:', error);
      message.error('获取订单详情失败');
    }
  };

  const handleUpdateStatus = async (orderId: number, newStatus: string) => {
    try {
      await orderService.updateOrderStatus(orderId, newStatus);
      message.success('订单状态更新成功');
      fetchOrders();
    } catch (error: any) {
      message.error(error.response?.data?.message || '更新失败');
    }
  };

  const columns: ColumnsType<Order> = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '订单号', dataIndex: 'order_no', key: 'order_no', width: 180 },
    {
      title: '用户',
      dataIndex: 'username',
      key: 'username',
      width: 100
    },
    {
      title: '订单金额',
      dataIndex: 'total_amount',
      key: 'total_amount',
      width: 100,
      render: (amount) => `¥${amount}`
    },
    {
      title: '订单状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => (
        <Tag color={statusMap[status]?.color}>{statusMap[status]?.text}</Tag>
      )
    },
    {
      title: '收货人',
      dataIndex: 'receiver_name',
      key: 'receiver_name',
      width: 100
    },
    {
      title: '联系电话',
      dataIndex: 'receiver_phone',
      key: 'receiver_phone',
      width: 120
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 160,
      render: (time) => new Date(time).toLocaleString('zh-CN')
    },
    {
      title: '操作',
      key: 'action',
      width: 250,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            查看
          </Button>
          {record.status === 'paid' && (
            <Button
              type="link"
              onClick={() => handleUpdateStatus(record.id, 'shipped')}
            >
              发货
            </Button>
          )}
          {record.status === 'shipped' && (
            <Button
              type="link"
              onClick={() => handleUpdateStatus(record.id, 'completed')}
            >
              完成
            </Button>
          )}
        </Space>
      )
    }
  ];

  const itemColumns: ColumnsType<OrderItem> = [
    { title: '图书名称', dataIndex: 'book_title', key: 'book_title' },
    {
      title: '单价',
      key: 'book_price',
      render: (record) => `¥${record.book_price || record.price || 0}`
    },
    { title: '数量', dataIndex: 'quantity', key: 'quantity' },
    {
      title: '小计',
      dataIndex: 'subtotal',
      key: 'subtotal',
      render: (subtotal) => <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>¥{subtotal}</span>
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Select
          placeholder="订单状态"
          allowClear
          style={{ width: 150 }}
          onChange={(val) => {
            setStatus(val || '');
            setPage(1);
          }}
        >
          <Option value="pending">待支付</Option>
          <Option value="paid">已支付</Option>
          <Option value="shipped">已发货</Option>
          <Option value="completed">已完成</Option>
          <Option value="cancelled">已取消</Option>
        </Select>
      </div>

      <Table
        columns={columns}
        dataSource={orders}
        rowKey="id"
        loading={loading}
        scroll={{ x: 1200 }}
        pagination={{
          current: page,
          total,
          pageSize: 10,
          onChange: setPage,
          showTotal: (total) => `共 ${total} 条`
        }}
      />

      <Modal
        title={<span style={{ color: '#fff' }}>订单详情</span>}
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={800}
        styles={{
          body: { background: '#1e1e1e', color: '#fff' },
          header: { background: '#1e1e1e', color: '#fff' }
        }}
      >
        {selectedOrder && (
          <div style={{ color: '#fff' }}>
            <Descriptions bordered column={2} style={{ background: '#1e1e1e' }}>
              <Descriptions.Item label="订单号">{(selectedOrder as any).order_no || '-'}</Descriptions.Item>
              <Descriptions.Item label="订单状态">
                <Tag color={statusMap[(selectedOrder as any).status]?.color}>
                  {statusMap[(selectedOrder as any).status]?.text}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="用户名">{(selectedOrder as any).username || '-'}</Descriptions.Item>
              <Descriptions.Item label="订单金额">
                <span style={{ color: '#ff4d4f', fontSize: 16, fontWeight: 'bold' }}>
                  ¥{(selectedOrder as any).total_amount || 0}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="收货人">{(selectedOrder as any).receiver_name || '-'}</Descriptions.Item>
              <Descriptions.Item label="联系电话">{(selectedOrder as any).receiver_phone || '-'}</Descriptions.Item>
              <Descriptions.Item label="收货地址" span={2}>
                {(selectedOrder as any).receiver_address || '-'}
              </Descriptions.Item>
              {(selectedOrder as any).remark && (
                <Descriptions.Item label="订单备注" span={2}>
                  {(selectedOrder as any).remark}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="创建时间" span={2}>
                {(selectedOrder as any).created_at ? new Date((selectedOrder as any).created_at).toLocaleString('zh-CN') : '-'}
              </Descriptions.Item>
              {(selectedOrder as any).payment_time && (
                <Descriptions.Item label="支付时间" span={2}>
                  {new Date((selectedOrder as any).payment_time).toLocaleString('zh-CN')}
                </Descriptions.Item>
              )}
              {(selectedOrder as any).ship_time && (
                <Descriptions.Item label="发货时间" span={2}>
                  {new Date((selectedOrder as any).ship_time).toLocaleString('zh-CN')}
                </Descriptions.Item>
              )}
              {(selectedOrder as any).complete_time && (
                <Descriptions.Item label="完成时间" span={2}>
                  {new Date((selectedOrder as any).complete_time).toLocaleString('zh-CN')}
                </Descriptions.Item>
              )}
            </Descriptions>

            <div style={{ marginTop: 24 }}>
              <h3 style={{ color: '#fff' }}>订单商品</h3>
              <Table
                columns={itemColumns}
                dataSource={orderItems}
                rowKey="id"
                pagination={false}
                className="dark-table"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminOrders;
