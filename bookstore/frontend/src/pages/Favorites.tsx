import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Empty, message, Spin } from 'antd';
import { useNavigate } from 'react-router-dom';
import { DeleteOutlined } from '@ant-design/icons';
import { favoriteService } from '../services/api';

interface Favorite {
  id: number;
  book_id: number;
  title: string;
  author: string;
  price: number;
  cover_image?: string;
  stock: number;
  sales: number;
  category_name?: string;
  created_at: string;
}

const Favorites: React.FC = () => {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const response: any = await favoriteService.getUserFavorites();
      setFavorites(response.data.favorites || []);
    } catch (error) {
      message.error('获取收藏列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (bookId: number) => {
    try {
      await favoriteService.removeFavorite(bookId);
      message.success('取消收藏成功');
      fetchFavorites();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  return (
    <Card
      title={<span style={{ color: '#fff' }}>我的收藏</span>}
      style={{
        background: 'rgba(30, 30, 30, 0.85)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        color: '#fff'
      }}
      headStyle={{ background: 'transparent', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
      bodyStyle={{ background: 'transparent' }}
    >
      <Spin spinning={loading}>
        {favorites.length === 0 ? (
          <Empty description="暂无收藏" style={{ marginTop: 60 }} />
        ) : (
          <Row gutter={[16, 16]}>
            {favorites.map(item => (
              <Col key={item.id} xs={24} sm={12} md={8} lg={6}>
                <Card
                  hoverable
                  style={{
                    background: 'rgba(30, 30, 30, 0.85)',
                    border: '1px solid rgba(255, 255, 255, 0.2)'
                  }}
                  bodyStyle={{ background: 'transparent' }}
                  cover={
                    <div
                      style={{
                        height: 240,
                        overflow: 'hidden',
                        background: 'rgba(0, 0, 0, 0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                      onClick={() => navigate(`/books/${item.book_id}`)}
                    >
                      {item.cover_image ? (
                        <img alt={item.title} src={item.cover_image} style={{ height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ fontSize: 48 }}>📖</div>
                      )}
                    </div>
                  }
                  actions={[
                    <Button
                      type="link"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => handleRemove(item.book_id)}
                    >
                      取消收藏
                    </Button>
                  ]}
                >
                  <Card.Meta
                    title={
                      <div
                        style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', cursor: 'pointer', color: '#fff' }}
                        onClick={() => navigate(`/books/${item.book_id}`)}
                      >
                        {item.title}
                      </div>
                    }
                    description={
                      <div>
                        <div style={{ color: '#ccc', marginBottom: 8 }}>{item.author}</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ color: '#ff4d4f', fontSize: 18, fontWeight: 'bold' }}>¥{item.price}</span>
                          <span style={{ color: '#999', fontSize: 12 }}>销量: {item.sales}</span>
                        </div>
                      </div>
                    }
                  />
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Spin>
    </Card>
  );
};

export default Favorites;
