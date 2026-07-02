using Dapper;
using MySql.Data.MySqlClient;
using BookstoreAPI.NET.Models;

namespace BookstoreAPI.NET.Repositories
{
    public class ReviewRepository
    {
        private readonly string _connectionString;

        public ReviewRepository(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        private MySqlConnection GetConnection()
        {
            return new MySqlConnection(_connectionString);
        }

        public async Task<IEnumerable<Review>> GetByBookId(int bookId, int page, int limit)
        {
            using var connection = GetConnection();
            var offset = (page - 1) * limit;
            var sql = @"SELECT r.*, u.username as Username
                        FROM reviews r
                        JOIN users u ON r.user_id = u.id
                        WHERE r.book_id = @BookId
                        ORDER BY r.created_at DESC
                        LIMIT @Limit OFFSET @Offset";
            return await connection.QueryAsync<Review>(sql, new { BookId = bookId, Limit = limit, Offset = offset });
        }

        public async Task<int> GetBookReviewCount(int bookId)
        {
            using var connection = GetConnection();
            var sql = "SELECT COUNT(*) FROM reviews WHERE book_id = @BookId";
            return await connection.ExecuteScalarAsync<int>(sql, new { BookId = bookId });
        }

        public async Task<Review?> GetByUserAndBook(int userId, int bookId)
        {
            using var connection = GetConnection();
            var sql = "SELECT * FROM reviews WHERE user_id = @UserId AND book_id = @BookId";
            return await connection.QueryFirstOrDefaultAsync<Review>(sql, new { UserId = userId, BookId = bookId });
        }

        public async Task<int> Create(Review review)
        {
            using var connection = GetConnection();
            var sql = @"INSERT INTO reviews (user_id, book_id, rating, content)
                        VALUES (@UserId, @BookId, @Rating, @Content);
                        SELECT LAST_INSERT_ID();";
            return await connection.ExecuteScalarAsync<int>(sql, review);
        }

        public async Task<bool> Delete(int id, int userId)
        {
            using var connection = GetConnection();
            var sql = "DELETE FROM reviews WHERE id = @Id AND user_id = @UserId";
            var rows = await connection.ExecuteAsync(sql, new { Id = id, UserId = userId });
            return rows > 0;
        }
    }
}
