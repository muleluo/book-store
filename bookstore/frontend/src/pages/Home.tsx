import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Pagination, Spin, Empty, message, Carousel } from 'antd';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { bookService } from '../services/api';
import type { Book, Category } from '../types';
import { navigateWithViewTransition } from '../utils/transition';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [categoryId, setCategoryId] = useState('');
  const [sortBy, setSortBy] = useState('created_at');

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    // 从 URL 参数读取筛选条件
    const filterType = searchParams.get('filter');
    const filterId = searchParams.get('id');
    const sortType = searchParams.get('type');

    if (filterType === 'category' && filterId) {
      setCategoryId(filterId);
      setSortBy('created_at');
    } else if (filterType === 'sort' && sortType) {
      setCategoryId('');
      setSortBy(sortType);
    } else if (filterType === 'all') {
      setCategoryId('');
      setSortBy('created_at');
    }
  }, [searchParams]);

  useEffect(() => {
    fetchBooks();
  }, [page, categoryId, sortBy]);

  const fetchCategories = async () => {
    try {
      const response: any = await bookService.getCategories();
      setCategories(response.data);
    } catch (error) {
      console.error('获取分类失败:', error);
    }
  };

  const fetchBooks = async () => {
    // 如果已有数据，先触发淡出动画
    if (books.length > 0) {
      setTransitioning(true);
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    setLoading(true);
    try {
      const response: any = await bookService.getBooks({
        page,
        limit: 12,
        category_id: categoryId,
        sort: sortBy,
        order: 'DESC'
      });
      setBooks(response.data.books);
      setTotal(response.data.total);

      // 数据更新后，等待一帧再触发淡入
      await new Promise(resolve => setTimeout(resolve, 50));
      setTransitioning(false);
    } catch (error) {
      message.error('获取图书列表失败');
      setTransitioning(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Banner轮播图 */}
      <Carousel autoplay style={{ marginBottom: 32, borderRadius: 8, overflow: 'hidden' }}>
        <div>
          <div style={{
            height: window.innerWidth <= 768 ? 200 : 300,
            backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url(/images/front1.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <div style={{ textAlign: 'center', padding: '0 20px' }}>
              <h1 style={{ fontSize: window.innerWidth <= 768 ? 28 : 48, marginBottom: 16, color: 'white', textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}>📚 欢迎来到在线书店</h1>
              <p style={{ fontSize: window.innerWidth <= 768 ? 14 : 20, textShadow: '1px 1px 2px rgba(0,0,0,0.8)' }}>发现好书，享受阅读</p>
            </div>
          </div>
        </div>
        <div>
          <div style={{
            height: window.innerWidth <= 768 ? 200 : 300,
            backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url(/images/front2.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <div style={{ textAlign: 'center', padding: '0 20px' }}>
              <h1 style={{ fontSize: window.innerWidth <= 768 ? 28 : 48, marginBottom: 16, color: 'white', textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}>🎉 新书上架</h1>
              <p style={{ fontSize: window.innerWidth <= 768 ? 14 : 20, textShadow: '1px 1px 2px rgba(0,0,0,0.8)' }}>热门漫画，精彩不断</p>
            </div>
          </div>
        </div>
        <div>
          <div style={{
            height: window.innerWidth <= 768 ? 200 : 300,
            backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url(/images/front3.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <div style={{ textAlign: 'center', padding: '0 20px' }}>
              <h1 style={{ fontSize: window.innerWidth <= 768 ? 28 : 48, marginBottom: 16, color: 'white', textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}>💰 限时优惠</h1>
              <p style={{ fontSize: window.innerWidth <= 768 ? 14 : 20, textShadow: '1px 1px 2px rgba(0,0,0,0.8)' }}>精选图书，超值特惠</p>
            </div>
          </div>
        </div>
      </Carousel>

      {/* 快捷分类入口 */}
      <Row gutter={16} style={{ marginBottom: 32 }}>
        {categories.slice(0, 4).map((cat, index) => {
          const bgImages = [
            '/images/xiaoyuan1.jpeg',
            '/images/rexue.jpeg',
            '/images/tuili1.jpeg',
            '/images/qihuan.jpeg'
          ];
          return (
            <Col key={cat.id} span={6}>
              <Card
                hoverable
                onClick={() => navigate(`/?filter=category&id=${cat.id}`)}
                style={{
                  textAlign: 'center',
                  backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url(${bgImages[index]})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  height: 150,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  border: '1px solid rgba(255, 255, 255, 0)',
                  transition: 'all 0.3s ease'
                }}
                bodyStyle={{ padding: 0, width: '100%' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.border = '1px solid rgba(255, 255, 255, 0.6)';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(255, 255, 255, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.border = '1px solid rgba(255, 255, 255, 0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>📚</div>
                  <div style={{ fontSize: 16, fontWeight: 'bold', textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}>{cat.name}</div>
                </div>
              </Card>
            </Col>
          );
        })}
      </Row>

      <Spin spinning={loading && books.length === 0}>
        {books.length === 0 && !loading ? (
          <Empty description="暂无图书" style={{ marginTop: 60 }} />
        ) : (
          <>
            <Row
              gutter={[16, 16]}
              style={{
                opacity: transitioning ? 0 : 1,
                transform: transitioning ? 'translateY(-10px)' : 'translateY(0)',
                transition: 'opacity 0.2s ease-out, transform 0.2s ease-out'
              }}
            >
              {books.map((book, index) => (
                <Col key={book.id} xs={24} sm={12} md={8} lg={6}>
                  <Card
                    hoverable
                    style={{
                      background: 'rgba(30, 30, 30, 0.85)',
                      border: '1px solid rgba(255, 255, 255, 0)',
                      transition: 'all 0.3s ease',
                      animation: 'slideInUp 0.3s ease-out forwards',
                      animationDelay: `${index * 0.03}s`,
                      opacity: 0
                    }}
                    bodyStyle={{ background: 'transparent' }}
                    cover={
                      <div style={{ height: 240, overflow: 'hidden', background: 'rgba(0, 0, 0, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {book.cover_image ? (
                          <img alt={book.title} src={book.cover_image} style={{ height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ fontSize: 48 }}>📖</div>
                        )}
                      </div>
                    }
                    onClick={() => navigateWithViewTransition(navigate, `/books/${book.id}`, 'down')}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.border = '1px solid rgba(255, 255, 255, 0.6)';
                      e.currentTarget.style.boxShadow = '0 0 20px rgba(255, 255, 255, 0.3)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.border = '1px solid rgba(255, 255, 255, 0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <Card.Meta
                      title={<div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#fff' }}>{book.title}</div>}
                      description={
                        <div>
                          <div style={{ color: '#ccc', marginBottom: 8 }}>{book.author}</div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: '#ff4d4f', fontSize: 18, fontWeight: 'bold' }}>¥{book.price}</span>
                            <span style={{ color: '#999', fontSize: 12 }}>销量: {book.sales}</span>
                          </div>
                        </div>
                      }
                    />
                  </Card>
                </Col>
              ))}
            </Row>

            <div style={{ marginTop: 24, textAlign: 'center' }}>
              <Pagination
                current={page}
                total={total}
                pageSize={12}
                onChange={setPage}
                showSizeChanger={false}
                showTotal={(total) => `共 ${total} 本图书`}
              />
            </div>
          </>
        )}
      </Spin>
    </div>
  );
};

export default Home;
