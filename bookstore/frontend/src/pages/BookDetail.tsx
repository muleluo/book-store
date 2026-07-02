import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Row, Col, Button, InputNumber, Descriptions, Tag, Spin, message, Breadcrumb, Rate, List, Avatar, Empty } from 'antd';
import { ShoppingCartOutlined, ArrowLeftOutlined, HomeOutlined, UserOutlined, HeartOutlined, HeartFilled } from '@ant-design/icons';
import { bookService, cartService, reviewService, favoriteService } from '../services/api';
import type { Book, Review } from '../types';
import { navigateWithTransition, navigateWithViewTransition } from '../utils/transition';
import '../components/TransitionScreen.css';

const BookDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [avgRating, setAvgRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [recommendedBooks, setRecommendedBooks] = useState<Book[]>([]);

  useEffect(() => {
    if (id) {
      fetchBookDetail();
      fetchReviews();
      checkFavoriteStatus();
      fetchRecommendedBooks();
    }
  }, [id]);

  const fetchBookDetail = async () => {
    setLoading(true);
    try {
      const response: any = await bookService.getBookById(Number(id));
      // Node.js backend returns { success, data: book }
      setBook(response.data);
    } catch (error) {
      message.error('获取图书详情失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    setReviewsLoading(true);
    try {
      const response: any = await reviewService.getBookReviews(Number(id), { page: 1, limit: 10 });
      // Node.js backend returns { success, data: { reviews, avgRating, reviewCount } }
      setReviews(response.data.reviews || []);
      setAvgRating(parseFloat(response.data.avgRating || 0));
      setReviewCount(response.data.reviewCount || 0);
    } catch (error) {
      console.error('获取评论失败:', error);
    } finally {
      setReviewsLoading(false);
    }
  };

  const fetchRecommendedBooks = async () => {
    try {
      const response: any = await bookService.getRecommendedBooks({ book_id: Number(id), limit: 4 });
      // Node.js backend returns { success, data: books array }
      const filtered = response.data.filter((b: Book) => b.id !== Number(id));
      setRecommendedBooks(filtered);
    } catch (error) {
      console.error('获取推荐图书失败:', error);
    }
  };

  const checkFavoriteStatus = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response: any = await favoriteService.checkFavorite(Number(id));
      // Node.js backend returns { success, data: { isFavorited } }
      setIsFavorited(response.data.isFavorited);
    } catch (error) {
      console.error('检查收藏状态失败:', error);
    }
  };

  const handleToggleFavorite = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      message.warning('请先登录');
      navigateWithTransition(navigate, '/login', '请先登录');
      return;
    }

    setFavoriteLoading(true);
    try {
      if (isFavorited) {
        await favoriteService.removeFavorite(Number(id));
        message.success('取消收藏成功');
        setIsFavorited(false);
      } else {
        await favoriteService.addFavorite(Number(id));
        message.success('收藏成功');
        setIsFavorited(true);
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    } finally {
      setFavoriteLoading(false);
    }
  };

  const handleAddToCart = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      message.warning('请先登录');
      navigateWithTransition(navigate, '/login', '请先登录');
      return;
    }

    setAddingToCart(true);
    try {
      await cartService.addToCart({
        book_id: Number(id),
        quantity
      });
      message.success('已添加到购物车');
    } catch (error: any) {
      message.error(error.response?.data?.message || '添加失败');
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!book) {
    return <div>图书不存在</div>;
  }

  return (
    <div>
      <Breadcrumb style={{ marginBottom: 16 }} items={[
        { title: <a onClick={() => navigate('/')}><HomeOutlined /> 首页</a> },
        { title: <a onClick={() => navigate('/')}>图书列表</a> },
        { title: book.title }
      ]} />

      <Card style={{
        background: 'rgba(30, 30, 30, 0.85)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        color: '#fff'
      }}
      bodyStyle={{ background: 'transparent' }}>
        <Row gutter={32}>
          <Col span={8}>
            <div style={{ background: 'rgba(0, 0, 0, 0.3)', height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {book.cover_image ? (
                <img src={book.cover_image} alt={book.title} style={{ maxHeight: '100%', maxWidth: '100%' }} />
              ) : (
                <div style={{ fontSize: 120 }}>📖</div>
              )}
            </div>
          </Col>

          <Col span={16}>
            <h1 style={{ color: '#fff' }}>{book.title}</h1>
            <Descriptions column={1} style={{ marginTop: 16 }}>
              <Descriptions.Item label={<span style={{ color: '#ccc' }}>作者</span>}>
                <span style={{ color: '#fff' }}>{book.author}</span>
              </Descriptions.Item>
              <Descriptions.Item label={<span style={{ color: '#ccc' }}>出版社</span>}>
                <span style={{ color: '#fff' }}>{book.publisher || '-'}</span>
              </Descriptions.Item>
              <Descriptions.Item label={<span style={{ color: '#ccc' }}>ISBN</span>}>
                <span style={{ color: '#fff' }}>{book.isbn || '-'}</span>
              </Descriptions.Item>
              <Descriptions.Item label={<span style={{ color: '#ccc' }}>分类</span>}>
                {book.category_name ? <Tag color="blue">{book.category_name}</Tag> : '-'}
              </Descriptions.Item>
              <Descriptions.Item label={<span style={{ color: '#ccc' }}>出版日期</span>}>
                <span style={{ color: '#fff' }}>{book.publish_date || '-'}</span>
              </Descriptions.Item>
              <Descriptions.Item label={<span style={{ color: '#ccc' }}>页数</span>}>
                <span style={{ color: '#fff' }}>{book.pages || '-'}</span>
              </Descriptions.Item>
              <Descriptions.Item label={<span style={{ color: '#ccc' }}>销量</span>}>
                <span style={{ color: '#fff' }}>{book.sales}</span>
              </Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 24, padding: 16, background: 'rgba(0, 0, 0, 0.3)', borderRadius: 8 }}>
              <div style={{ fontSize: 24, color: '#ff4d4f', marginBottom: 16 }}>
                ¥{book.price}
              </div>
              <div style={{ marginBottom: 16, color: '#fff' }}>
                库存：<span style={{ color: book.stock > 0 ? '#52c41a' : '#ff4d4f' }}>
                  {book.stock > 0 ? `${book.stock} 本` : '缺货'}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <span>数量：</span>
                <InputNumber
                  min={1}
                  max={book.stock}
                  value={quantity}
                  onChange={(val) => setQuantity(val || 1)}
                  disabled={book.stock === 0}
                />
                <Button
                  type="primary"
                  size="large"
                  icon={<ShoppingCartOutlined />}
                  onClick={handleAddToCart}
                  loading={addingToCart}
                  disabled={book.stock === 0}
                >
                  加入购物车
                </Button>
                <Button
                  size="large"
                  icon={isFavorited ? <HeartFilled style={{ color: '#ff4d4f' }} /> : <HeartOutlined />}
                  onClick={handleToggleFavorite}
                  loading={favoriteLoading}
                >
                  {isFavorited ? '已收藏' : '收藏'}
                </Button>
              </div>
            </div>

            {book.description && (
              <div style={{ marginTop: 24 }}>
                <h3 style={{ color: '#fff' }}>图书简介</h3>
                <p style={{ lineHeight: 1.8, color: '#ccc' }}>{book.description}</p>
              </div>
            )}
          </Col>
        </Row>
      </Card>

      {/* 评论区 */}
      <Card
        title={<span style={{ color: '#fff' }}>用户评价</span>}
        style={{
          marginTop: 16,
          background: 'rgba(30, 30, 30, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          color: '#fff'
        }}
        headStyle={{ background: 'transparent', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
        bodyStyle={{ background: 'transparent' }}
      >
        {reviewCount > 0 && (
          <div style={{ marginBottom: 24, padding: 16, background: 'rgba(0, 0, 0, 0.3)', borderRadius: 8 }}>
            <Row align="middle" gutter={16}>
              <Col>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 36, fontWeight: 'bold', color: '#ff6b00' }}>{avgRating}</div>
                  <Rate disabled value={avgRating} allowHalf />
                  <div style={{ marginTop: 8, color: '#ccc' }}>{reviewCount} 条评价</div>
                </div>
              </Col>
            </Row>
          </div>
        )}

        <List
          loading={reviewsLoading}
          dataSource={reviews}
          locale={{ emptyText: <Empty description="暂无评价" /> }}
          renderItem={(review) => (
            <List.Item style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
              <List.Item.Meta
                avatar={<Avatar icon={<UserOutlined />} />}
                title={
                  <div style={{ color: '#fff' }}>
                    <span>{review.real_name || review.username}</span>
                    <Rate disabled value={review.rating} style={{ marginLeft: 16, fontSize: 14 }} />
                  </div>
                }
                description={
                  <div>
                    <div style={{ marginTop: 8, color: '#ccc' }}>{review.content || '用户未填写评价内容'}</div>
                    <div style={{ marginTop: 8, color: '#999', fontSize: 12 }}>
                      {new Date(review.created_at).toLocaleString('zh-CN')}
                    </div>
                  </div>
                }
              />
            </List.Item>
          )}
        />
      </Card>

      {/* 推荐图书 */}
      {recommendedBooks.length > 0 && (
        <Card
          title={<span style={{ color: '#fff' }}>相关推荐</span>}
          style={{
            marginTop: 16,
            background: 'rgba(30, 30, 30, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: '#fff'
          }}
          headStyle={{ background: 'transparent', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
          bodyStyle={{ background: 'transparent' }}
        >
          <Row gutter={[16, 16]}>
            {recommendedBooks.map(book => (
              <Col key={book.id} xs={24} sm={12} md={6}>
                <Card
                  hoverable
                  style={{
                    background: 'rgba(30, 30, 30, 0.85)',
                    border: '1px solid rgba(255, 255, 255, 0.2)'
                  }}
                  bodyStyle={{ background: 'transparent' }}
                  cover={
                    <div style={{ height: 200, overflow: 'hidden', background: 'rgba(0, 0, 0, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {book.cover_image ? (
                        <img alt={book.title} src={book.cover_image} style={{ height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ fontSize: 48 }}>📖</div>
                      )}
                    </div>
                  }
                  onClick={() => navigateWithViewTransition(navigate, `/books/${book.id}`, 'down')}
                >
                  <Card.Meta
                    title={<div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#fff' }}>{book.title}</div>}
                    description={
                      <div>
                        <div style={{ color: '#ccc', marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{book.author}</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ color: '#ff4d4f', fontSize: 16, fontWeight: 'bold' }}>¥{book.price}</span>
                          <span style={{ color: '#999', fontSize: 12 }}>销量: {book.sales}</span>
                        </div>
                      </div>
                    }
                  />
                </Card>
              </Col>
            ))}
          </Row>
        </Card>
      )}
    </div>
  );
};

export default BookDetail;
