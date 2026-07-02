using Dapper;
using MySql.Data.MySqlClient;
using BookstoreAPI.NET.Models;

namespace BookstoreAPI.NET.Repositories
{
    public class BookRepository
    {
        private readonly string _connectionString;

        public BookRepository(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        private MySqlConnection GetConnection()
        {
            return new MySqlConnection(_connectionString);
        }

        public async Task<IEnumerable<Book>> GetAll(int page, int limit, string? keyword, int? categoryId, string? sort, string? order)
        {
            using var connection = GetConnection();
            var offset = (page - 1) * limit;

            var orderBy = sort switch
            {
                "price" => order == "asc" ? "b.price ASC" : "b.price DESC",
                "sales" => order == "asc" ? "b.sales ASC" : "b.sales DESC",
                _ => "b.sales DESC"
            };

            var sql = $@"SELECT b.id as Id, b.title as Title, b.author as Author, b.publisher as Publisher,
                        b.isbn as Isbn, b.category_id as CategoryId, b.price as Price, b.stock as Stock,
                        b.cover_image as CoverImage, b.description as Description, b.publish_date as PublishDate,
                        b.pages as Pages, b.status as Status, b.sales as Sales,
                        b.created_at as CreatedAt, b.updated_at as UpdatedAt,
                        c.name as CategoryName
                        FROM books b
                        LEFT JOIN categories c ON b.category_id = c.id
                        WHERE b.status = 1
                        AND (@Keyword IS NULL OR b.title LIKE @KeywordPattern OR b.author LIKE @KeywordPattern)
                        AND (@CategoryId IS NULL OR b.category_id = @CategoryId)
                        ORDER BY {orderBy}
                        LIMIT @Limit OFFSET @Offset";

            return await connection.QueryAsync<Book>(sql, new
            {
                Keyword = keyword,
                KeywordPattern = $"%{keyword}%",
                CategoryId = categoryId,
                Limit = limit,
                Offset = offset
            });
        }

        public async Task<int> GetTotalCount(string? keyword, int? categoryId)
        {
            using var connection = GetConnection();
            var sql = @"SELECT COUNT(*) FROM books
                        WHERE status = 1
                        AND (@Keyword IS NULL OR title LIKE @KeywordPattern OR author LIKE @KeywordPattern)
                        AND (@CategoryId IS NULL OR category_id = @CategoryId)";
            return await connection.ExecuteScalarAsync<int>(sql, new
            {
                Keyword = keyword,
                KeywordPattern = $"%{keyword}%",
                CategoryId = categoryId
            });
        }

        public async Task<Book?> GetById(int id)
        {
            using var connection = GetConnection();
            var sql = @"SELECT b.id as Id, b.title as Title, b.author as Author, b.publisher as Publisher,
                        b.isbn as Isbn, b.category_id as CategoryId, b.price as Price, b.stock as Stock,
                        b.cover_image as CoverImage, b.description as Description, b.publish_date as PublishDate,
                        b.pages as Pages, b.status as Status, b.sales as Sales,
                        b.created_at as CreatedAt, b.updated_at as UpdatedAt,
                        c.name as CategoryName
                        FROM books b
                        LEFT JOIN categories c ON b.category_id = c.id
                        WHERE b.id = @Id";
            return await connection.QueryFirstOrDefaultAsync<Book>(sql, new { Id = id });
        }

        public async Task<IEnumerable<Book>> GetRecommended(int? bookId, int limit)
        {
            using var connection = GetConnection();

            if (bookId.HasValue)
            {
                var sql = @"SELECT * FROM books
                            WHERE category_id = (SELECT category_id FROM books WHERE id = @BookId)
                            AND id != @BookId
                            AND status = 1
                            ORDER BY sales DESC
                            LIMIT @Limit";
                return await connection.QueryAsync<Book>(sql, new { BookId = bookId, Limit = limit });
            }
            else
            {
                var sql = @"SELECT * FROM books
                            WHERE status = 1
                            ORDER BY sales DESC
                            LIMIT @Limit";
                return await connection.QueryAsync<Book>(sql, new { Limit = limit });
            }
        }

        public async Task<int> Create(Book book)
        {
            using var connection = GetConnection();
            var sql = @"INSERT INTO books (title, author, publisher, isbn, category_id, price, stock,
                        cover_image, description, publish_date, pages, status)
                        VALUES (@Title, @Author, @Publisher, @Isbn, @CategoryId, @Price, @Stock,
                        @CoverImage, @Description, @PublishDate, @Pages, @Status);
                        SELECT LAST_INSERT_ID();";
            return await connection.ExecuteScalarAsync<int>(sql, book);
        }

        public async Task<bool> Update(Book book)
        {
            using var connection = GetConnection();
            var sql = @"UPDATE books
                        SET title = @Title, author = @Author, publisher = @Publisher, isbn = @Isbn,
                            category_id = @CategoryId, price = @Price, stock = @Stock,
                            cover_image = @CoverImage, description = @Description,
                            publish_date = @PublishDate, pages = @Pages, status = @Status,
                            updated_at = NOW()
                        WHERE id = @Id";
            var rows = await connection.ExecuteAsync(sql, book);
            return rows > 0;
        }

        public async Task<bool> Delete(int id)
        {
            using var connection = GetConnection();
            var sql = "DELETE FROM books WHERE id = @Id";
            var rows = await connection.ExecuteAsync(sql, new { Id = id });
            return rows > 0;
        }

        public async Task<IEnumerable<Book>> GetTopSelling(int limit)
        {
            using var connection = GetConnection();
            var sql = @"SELECT b.*, c.name as CategoryName
                        FROM books b
                        LEFT JOIN categories c ON b.category_id = c.id
                        WHERE b.status = 1
                        ORDER BY b.sales DESC
                        LIMIT @Limit";
            return await connection.QueryAsync<Book>(sql, new { Limit = limit });
        }

        public async Task<bool> UpdateStock(int bookId, int quantity)
        {
            using var connection = GetConnection();
            var sql = "UPDATE books SET stock = stock + @Quantity, sales = sales + @Sales WHERE id = @BookId";
            var rows = await connection.ExecuteAsync(sql, new { BookId = bookId, Quantity = quantity, Sales = -quantity });
            return rows > 0;
        }
    }
}
