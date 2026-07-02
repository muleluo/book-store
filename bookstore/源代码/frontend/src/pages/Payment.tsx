import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Radio, message, Spin, Descriptions, Tag, Divider } from 'antd';
import { ArrowLeftOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { orderService } from '../services/api';
import type { Order } from '../types';

const statusMap: Record<string, { text: string; color: string }> = {
  pending: { text: '待支付', color: 'orange' },
  paid: { text: '已支付', color: 'blue' },
  shipped: { text: '已发货', color: 'cyan' },
  completed: { text: '已完成', color: 'green' },
  cancelled: { text: '已取消', color: 'red' }
};

const Payment: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('alipay');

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
    } catch (error) {
      message.error('获取订单信息失败');
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async () => {
    setPaying(true);
    try {
      await orderService.updateOrderStatus(Number(id), 'paid');
      message.success('支付成功！');
      navigate('/orders');
    } catch (error: any) {
      message.error(error.response?.data?.message || '支付失败');
    } finally {
      setPaying(false);
    }
  };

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

  if (order.status !== 'pending') {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <CheckCircleOutlined style={{ fontSize: 64, color: '#52c41a', marginBottom: 24 }} />
        <h2 style={{ color: '#fff' }}>该订单已支付</h2>
        <Button type="primary" onClick={() => navigate('/orders')}>
          返回订单列表
        </Button>
      </div>
    );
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
        title={<span style={{ color: '#fff' }}>订单支付</span>}
        style={{
          background: 'rgba(30, 30, 30, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          color: '#fff',
          maxWidth: 800,
          margin: '0 auto'
        }}
        headStyle={{ background: 'transparent', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
        bodyStyle={{ background: 'transparent' }}
      >
        <Descriptions bordered column={1}>
          <Descriptions.Item label="订单号">{order.order_no}</Descriptions.Item>
          <Descriptions.Item label="订单状态">
            <Tag color={statusMap[order.status]?.color}>{statusMap[order.status]?.text}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="订单金额">
            <span style={{ color: '#ff4d4f', fontSize: 24, fontWeight: 'bold' }}>¥{order.total_amount}</span>
          </Descriptions.Item>
          <Descriptions.Item label="收货人">{order.receiver_name}</Descriptions.Item>
          <Descriptions.Item label="联系电话">{order.receiver_phone}</Descriptions.Item>
          <Descriptions.Item label="收货地址">{order.receiver_address}</Descriptions.Item>
        </Descriptions>

        <Divider />

        <div style={{ marginTop: 24 }}>
          <h3 style={{ color: '#fff', marginBottom: 16 }}>选择支付方式</h3>
          <Radio.Group value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
            <Radio value="alipay" style={{ display: 'block', marginBottom: 12, color: '#fff' }}>
              支付宝
            </Radio>
            <Radio value="wechat" style={{ display: 'block', marginBottom: 12, color: '#fff' }}>
              微信支付
            </Radio>
            <Radio value="unionpay" style={{ display: 'block', color: '#fff' }}>
              银联支付
            </Radio>
          </Radio.Group>
        </div>

        <div style={{ marginTop: 32, textAlign: 'center' }}>
          <Button
            type="primary"
            size="large"
            loading={paying}
            onClick={handlePay}
            style={{ minWidth: 200 }}
          >
            确认支付 ¥{order.total_amount}
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default Payment;
