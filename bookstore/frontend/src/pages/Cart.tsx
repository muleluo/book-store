import React, { useState, useEffect } from 'react';
import { Card, Table, Button, InputNumber, Popconfirm, Empty, message, Space } from 'antd';
import { DeleteOutlined, ShoppingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { cartService } from '../services/api';
import type { CartItem } from '../types';
import type { ColumnsType } from 'antd/es/table';

const Cart: React.FC = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const response: any = await cartService.getCart();
      // Node.js backend returns { success, data: { items, totalAmount } }
      setCartItems(response.data.items || []);
      setTotalAmount(parseFloat(response.data.totalAmount || 0));
    } catch (error) {
      message.error('获取购物车失败');
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = async (id: number, quantity: number) => {
    try {
      await cartService.updateCartItem(id, quantity);
      message.success('更新成功');
      fetchCart();
    } catch (error: any) {
      message.error(error.response?.data?.message || '更新失败');
    }
  };

  const handleRemove = async (id: number) => {
    try {
      await cartService.removeFromCart(id);
      message.success('已移除');
      fetchCart();
      setSelectedRowKeys(selectedRowKeys.filter(key => key !== id));
    } catch (error) {
      message.error('删除失败');
    }
  };

  const handleClearCart = async () => {
    try {
      await cartService.clearCart();
      message.success('购物车已清空');
      fetchCart();
      setSelectedRowKeys([]);
    } catch (error) {
      message.error('清空失败');
    }
  };

  const handleCheckout = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要结算的商品');
      return;
    }
    navigate('/orders/create', { state: { cartItemIds: selectedRowKeys } });
  };

  const columns: ColumnsType<CartItem> = [
    {
      title: '图书信息',
      dataIndex: 'title',
      key: 'title',
      render: (text, record) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ width: 60, height: 80, background: 'rgba(0, 0, 0, 0.3)', marginRight: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {record.cover_image ? (
              <img src={record.cover_image} alt={text} style={{ maxWidth: '100%', maxHeight: '100%' }} />
            ) : (
              <span style={{ fontSize: 24 }}>📖</span>
            )}
          </div>
          <div>
            <div style={{ fontWeight: 'bold', marginBottom: 4, color: '#fff' }}>{text}</div>
            <div style={{ color: '#999', fontSize: 12 }}>{record.author}</div>
          </div>
        </div>
      )
    },
    {
      title: '单价',
      dataIndex: 'price',
      key: 'price',
      width: 120,
      render: (price) => <span style={{ color: '#ff4d4f' }}>¥{price}</span>
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 150,
      render: (quantity, record) => (
        <InputNumber
          min={1}
          max={record.stock}
          value={quantity}
          onChange={(val) => handleQuantityChange(record.id, val || 1)}
        />
      )
    },
    {
      title: '小计',
      key: 'subtotal',
      width: 120,
      render: (_, record) => (
        <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>
          ¥{(record.price * record.quantity).toFixed(2)}
        </span>
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Popconfirm
          title="确定要删除这本书吗？"
          onConfirm={() => handleRemove(record.id)}
          okText="确定"
          cancelText="取消"
        >
          <Button type="link" danger icon={<DeleteOutlined />}>
            删除
          </Button>
        </Popconfirm>
      )
    }
  ];

  const selectedTotal = cartItems
    .filter(item => selectedRowKeys.includes(item.id))
    .reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div>
      <Card
        title={<span style={{ color: '#fff' }}>购物车</span>}
        style={{
          background: 'rgba(30, 30, 30, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          color: '#fff'
        }}
        headStyle={{ background: 'transparent', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
        bodyStyle={{ background: 'transparent' }}
        extra={
          cartItems.length > 0 && (
            <Popconfirm
              title="确定要清空购物车吗？"
              onConfirm={handleClearCart}
              okText="确定"
              cancelText="取消"
            >
              <Button danger>清空购物车</Button>
            </Popconfirm>
          )
        }
      >
        {cartItems.length === 0 ? (
          <Empty
            description="购物车是空的"
            style={{ padding: '60px 0' }}
          >
            <Button type="primary" onClick={() => navigate('/')}>
              去逛逛
            </Button>
          </Empty>
        ) : (
          <>
            <Table
              rowSelection={{
                selectedRowKeys,
                onChange: setSelectedRowKeys
              }}
              columns={columns}
              dataSource={cartItems}
              rowKey="id"
              loading={loading}
              pagination={false}
              className="dark-table"
              style={{
                background: 'transparent'
              }}
            />

            <div style={{ marginTop: 24, padding: 16, background: '#f5f5f5', borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                已选择 <span style={{ color: '#1890ff', fontWeight: 'bold' }}>{selectedRowKeys.length}</span> 件商品
              </div>
              <Space size="large">
                <div>
                  合计：<span style={{ color: '#ff4d4f', fontSize: 24, fontWeight: 'bold' }}>
                    ¥{selectedTotal.toFixed(2)}
                  </span>
                </div>
                <Button
                  type="primary"
                  size="large"
                  icon={<ShoppingOutlined />}
                  onClick={handleCheckout}
                  disabled={selectedRowKeys.length === 0}
                >
                  结算
                </Button>
              </Space>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};

export default Cart;
