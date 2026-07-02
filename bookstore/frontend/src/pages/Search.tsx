import React, { useState, useEffect, useRef } from 'react';
import { Input, Card, Row, Col, Empty, Spin } from 'antd';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SearchOutlined } from '@ant-design/icons';
import { bookService } from '../services/api';
import { navigateWithViewTransition } from '../utils/transition';
import '../styles/search-page.css';

interface Book {
  id: number;
  title: string;
  author: string;
  price: number;
  cover_image: string;
  description: string;
}

const Search: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchValue, setSearchValue] = useState(searchParams.get('q') || '');
  const [suggestions, setSuggestions] = useState<Book[]>([]);
  const [searchResults, setSearchResults] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const inputRef = useRef<any>(null);

  useEffect(() => {
    // 自动聚焦搜索框
    setTimeout(() => {
      inputRef.current?.focus();
    }, 300);

    // 如果 URL 中有搜索参数，执行搜索
    const query = searchParams.get('q');
    if (query) {
      handleSearch(query);
    }
  }, []);

  // 搜索建议
  const fetchSuggestions = async (value: string) => {
    if (!value.trim()) {
      setSuggestions([]);
      return;
    }

    try {
      const response: any = await bookService.getBooks({
        keyword: value,
        limit: 5
      });
      setSuggestions(response.data.books || []);
      setShowSuggestions(true);
    } catch (error) {
      console.error('获取搜索建议失败:', error);
    }
  };

  // 处理输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);

    // 防抖处理
    if (value.trim()) {
      const timer = setTimeout(() => {
        fetchSuggestions(value);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  // 执行搜索
  const handleSearch = async (query?: string) => {
    const searchQuery = query || searchValue;
    if (!searchQuery.trim()) return;

    setLoading(true);
    setShowSuggestions(false);
    setHasSearched(true);

    try {
      const response: any = await bookService.getBooks({
        keyword: searchQuery
      });
      setSearchResults(response.data.books || []);
    } catch (error) {
      console.error('搜索失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 选择建议项
  const handleSelectSuggestion = (book: Book) => {
    setSearchValue(book.title);
    setShowSuggestions(false);
    handleSearch(book.title);
  };

  // 跳转到书籍详情
  const handleBookClick = (bookId: number) => {
    navigateWithViewTransition(navigate, `/books/${bookId}`, 'down');
  };

  return (
    <div className="search-page">
      <div className="search-container">
        {/* 搜索框 */}
        <div className="search-input-wrapper">
          <Input
            ref={inputRef}
            size="large"
            placeholder="搜索书籍名称、作者..."
            value={searchValue}
            onChange={handleInputChange}
            onPressEnter={() => handleSearch()}
            prefix={<SearchOutlined style={{ color: '#e91e63', fontSize: 20 }} />}
            className="search-input"
            allowClear
          />

          {/* 搜索建议下拉 */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="search-suggestions">
              {suggestions.map((book) => (
                <div
                  key={book.id}
                  className="suggestion-item"
                  onClick={() => handleSelectSuggestion(book)}
                >
                  <img src={book.cover_image} alt={book.title} className="suggestion-cover" />
                  <div className="suggestion-info">
                    <div className="suggestion-title">{book.title}</div>
                    <div className="suggestion-author">{book.author}</div>
                  </div>
                  <div className="suggestion-price">¥{book.price}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 搜索结果 */}
        {hasSearched && (
          <div className="search-results">
            {loading ? (
              <div className="loading-container">
                <Spin size="large" />
              </div>
            ) : searchResults.length > 0 ? (
              <>
                <div className="results-header">
                  找到 <span className="results-count">{searchResults.length}</span> 本相关书籍
                </div>
                <Row gutter={[24, 24]}>
                  {searchResults.map((book) => (
                    <Col xs={24} sm={12} md={8} lg={6} key={book.id}>
                      <Card
                        hoverable
                        className="book-card"
                        cover={
                          <div className="book-cover-wrapper">
                            <img alt={book.title} src={book.cover_image} />
                          </div>
                        }
                        onClick={() => handleBookClick(book.id)}
                      >
                        <Card.Meta
                          title={<div className="book-title">{book.title}</div>}
                          description={
                            <div className="book-info">
                              <div className="book-author">{book.author}</div>
                              <div className="book-price">¥{book.price}</div>
                            </div>
                          }
                        />
                      </Card>
                    </Col>
                  ))}
                </Row>
              </>
            ) : (
              <Empty
                description="没有找到相关书籍"
                style={{ marginTop: 60 }}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Search;
