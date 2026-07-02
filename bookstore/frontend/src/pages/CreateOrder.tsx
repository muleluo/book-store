import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, message, Spin, Divider } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import { cartService, orderService } from '../services/api';
import type { CartItem } from '../types';

const { TextArea } = Input;

const CreateOrder: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const cartItemIds = location.state?.cartItemIds || [];

  useEffect(() => {
    if (cartItemIds.length === 0) {
      message.error('请先选择商品');
      navigate('/cart');
      return;
    }
    fetchCartItems();
  }, []);

  const fetchCartItems = async () => {
    setLoading(true);
    try {
      const response: any = await cartService.getCart();
      const selectedItems = response.data.items.filter((item: CartItem) =>
        cartItemIds.includes(item.id)
      );
      setCartItems(selectedItems);
      const total = selectedItems.reduce((sum: number, item: CartItem) =>
        sum + item.price * item.quantity, 0
      );
      setTotalAmount(total);
    } catch (error) {
      message.error('获取购物车信息失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: any) => {
    if (cartItemIds.length === 0) {
      message.error('购物车为空，无法创建订单');
      return;
    }

    setSubmitting(true);
    try {
      const orderData = {
        receiver_name: values.receiver_name,
        receiver_phone: values.receiver_phone,
        receiver_address: values.receiver_address,
        remark: values.remark,
        cart_item_ids: cartItemIds
      };

      await orderService.createOrder(orderData);
      message.success('订单创建成功');
      navigate('/orders');
    } catch (error: any) {
      message.error(error.response?.data?.message || '创建订单失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="page-transition" style={{ maxWidth: 800, margin: '0 auto' }}>
      <Card
        title={<span style={{ color: '#fff' }}>确认订单信息</span>}
        style={{
          background: 'rgba(30, 30, 30, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          color: '#fff'
        }}
        headStyle={{ background: 'transparent', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
        bodyStyle={{ background: 'transparent' }}
      >
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ color: '#fff' }}>商品清单</h3>
          {cartItems.map(item => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ width: 50, height: 70, background: 'rgba(0, 0, 0, 0.3)', marginRight: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {item.cover_image ? (
                    <img src={item.cover_image} alt={item.title} style={{ maxWidth: '100%', maxHeight: '100%' }} />
                  ) : (
                    <span>📖</span>
                  )}
                </div>
                <div>
                  <div style={{ fontWeight: 'bold', color: '#fff' }}>{item.title}</div>
                  <div style={{ color: '#999', fontSize: 12 }}>{item.author}</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: '#ff4d4f' }}>¥{item.price}</div>
                <div style={{ color: '#999', fontSize: 12 }}>x{item.quantity}</div>
              </div>
            </div>
          ))}
          <div style={{ textAlign: 'right', marginTop: 16, fontSize: 18, color: '#fff' }}>
            合计：<span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>¥{totalAmount.toFixed(2)}</span>
          </div>
        </div>

        <Divider />

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            label={<span style={{ color: '#fff' }}>收货人</span>}
            name="receiver_name"
            rules={[{ required: true, message: '请输入收货人姓名' }]}
          >
            <Input placeholder="请输入收货人姓名" />
          </Form.Item>

          <Form.Item
            label={<span style={{ color: '#fff' }}>联系电话</span>}
            name="receiver_phone"
            rules={[
              { required: true, message: '请输入联系电话' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }
            ]}
          >
            <Input placeholder="请输入联系电话" />
          </Form.Item>

          <Form.Item
            label={<span style={{ color: '#fff' }}>收货地址</span>}
            name="receiver_address"
            rules={[{ required: true, message: '请输入收货地址' }]}
          >
            <TextArea rows={3} placeholder="请输入详细收货地址" />
          </Form.Item>

          <Form.Item
            label={<span style={{ color: '#fff' }}>订单备注</span>}
            name="remark"
          >
            <TextArea rows={2} placeholder="选填，可以告诉我们您的特殊需求" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={submitting} block size="large">
              提交订单
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default CreateOrder;
