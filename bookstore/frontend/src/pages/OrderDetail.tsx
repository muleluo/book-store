import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Table, Tag, Button, Popconfirm, message, Spin } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { orderService } from '../services/api';
import type { Order, OrderItem } from '../types';
import type { ColumnsType } from 'antd/es/table';

const statusMap: Record<string, { text: string; color: string }> = {
  pending: { text: '待支付', color: 'orange' },
  paid: { text: '已支付', color: 'blue' },
  shipped: { text: '已发货', color: 'cyan' },
  completed: { text: '已完成', color: 'green' },
  cancelled: { text: '已取消', color: 'red' }
};

const paymentMethodMap: Record<string, string> = {
  alipay: '支付宝',
  wechat: '微信支付',
  unionpay: '银联支付'
};

const OrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (id) {
      fetchOrderDetail();
    }
  }, [id]);

  const fetchOrderDetail = async () => {
    setLoading(true);
    try {
      const response: any = await orderService.getOrderDetail(Number(id));
      setOrder(response.data.order);
      setOrderItems(response.data.items || []);
    } catch (error) {
      message.error('获取订单详情失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      await orderService.cancelOrder(Number(id));
      message.success('订单已取消');
      fetchOrderDetail();
    } catch (error: any) {
      message.error(error.response?.data?.message || '取消订单失败');
    } finally {
      setCancelling(false);
    }
  };

  const columns: ColumnsType<OrderItem> = [
    {
      title: '图书名称',
      dataIndex: 'book_title',
      key: 'book_title'
    },
    {
      title: '单价',
      dataIndex: 'book_price',
      key: 'book_price',
      render: (price) => `¥${price}`
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity'
    },
    {
      title: '小计',
      dataIndex: 'subtotal',
      key: 'subtotal',
      render: (subtotal) => <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>¥{subtotal}</span>
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        order.status === 'completed' && (
          <Button
            type="link"
            onClick={() => navigate(`/books/${record.book_id}`)}
          >
            评价
          </Button>
        )
      )
    }
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!order) {
    return <div>订单不存在</div>;
  }

  return (
    <div className="page-transition">
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/orders')}
        style={{ marginBottom: 16 }}
      >
        返回订单列表
      </Button>

      <Card
        title={<span style={{ color: '#fff' }}>订单详情</span>}
        style={{
          background: 'rgba(30, 30, 30, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          color: '#fff'
        }}
        headStyle={{ background: 'transparent', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
        bodyStyle={{ background: 'transparent' }}
        extra={
          order.status === 'pending' && (
            <Popconfirm
              title="确定要取消这个订单吗？"
              onConfirm={handleCancelOrder}
              okText="确定"
              cancelText="取消"
            >
              <Button danger loading={cancelling}>
                取消订单
              </Button>
            </Popconfirm>
          )
        }
      >
        <Descriptions bordered column={2}>
          <Descriptions.Item label="订单号">{order.order_no}</Descriptions.Item>
          <Descriptions.Item label="订单状态">
            <Tag color={statusMap[order.status]?.color}>{statusMap[order.status]?.text}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="订单金额">
            <span style={{ color: '#ff4d4f', fontSize: 18, fontWeight: 'bold' }}>¥{order.total_amount}</span>
          </Descriptions.Item>
          <Descriptions.Item label="支付方式">
            {order.payment_method ? paymentMethodMap[order.payment_method] || order.payment_method : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="创建时间">
            {new Date(order.created_at).toLocaleString('zh-CN')}
          </Descriptions.Item>
          {order.payment_time && (
            <Descriptions.Item label="支付时间">
              {new Date(order.payment_time).toLocaleString('zh-CN')}
            </Descriptions.Item>
          )}
          <Descriptions.Item label="收货人">{order.receiver_name}</Descriptions.Item>
          <Descriptions.Item label="联系电话">{order.receiver_phone}</Descriptions.Item>
          <Descriptions.Item label="收货地址" span={2}>
            {order.receiver_address}
          </Descriptions.Item>
          {order.remark && (
            <Descriptions.Item label="订单备注" span={2}>
              {order.remark}
            </Descriptions.Item>
          )}
          {order.ship_time && (
            <>
              <Descriptions.Item label="发货时间">
                {new Date(order.ship_time).toLocaleString('zh-CN')}
              </Descriptions.Item>
              <Descriptions.Item label="物流公司">
                {order.shipping_company || '顺丰速运'}
              </Descriptions.Item>
              <Descriptions.Item label="物流单号" span={2}>
                {order.tracking_number || '-'}
              </Descriptions.Item>
            </>
          )}
          {order.complete_time && (
            <Descriptions.Item label="完成时间" span={2}>
              {new Date(order.complete_time).toLocaleString('zh-CN')}
            </Descriptions.Item>
          )}
        </Descriptions>

        <div style={{ marginTop: 24 }}>
          <h3 style={{ color: '#fff' }}>订单商品</h3>
          <Table
            columns={columns}
            dataSource={orderItems}
            rowKey="id"
            pagination={false}
            className="dark-table"
            style={{ background: 'transparent' }}
          />
        </div>
      </Card>
    </div>
  );
};

export default OrderDetail;
