using Dapper;
using MySql.Data.MySqlClient;
using BookstoreAPI.NET.Models;

namespace BookstoreAPI.NET.Repositories
{
    public class FavoriteRepository
    {
        private readonly string _connectionString;

        public FavoriteRepository(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        private MySqlConnection GetConnection()
        {
            return new MySqlConnection(_connectionString);
        }

        public async Task<IEnumerable<Favorite>> GetByUserId(int userId, int page, int limit)
        {
            using var connection = GetConnection();
            var offset = (page - 1) * limit;
            var sql = @"SELECT f.*, b.title as BookTitle, b.author as Author, b.price as Price,
                        b.cover_image as CoverImage
                        FROM favorites f
                        JOIN books b ON f.book_id = b.id
                        WHERE f.user_id = @UserId
                        ORDER BY f.created_at DESC
                        LIMIT @Limit OFFSET @Offset";
            return await connection.QueryAsync<Favorite>(sql, new { UserId = userId, Limit = limit, Offset = offset });
        }

        public async Task<int> GetUserFavoriteCount(int userId)
        {
            using var connection = GetConnection();
            var sql = "SELECT COUNT(*) FROM favorites WHERE user_id = @UserId";
            return await connection.ExecuteScalarAsync<int>(sql, new { UserId = userId });
        }

        public async Task<Favorite?> GetByUserAndBook(int userId, int bookId)
        {
            using var connection = GetConnection();
            var sql = "SELECT * FROM favorites WHERE user_id = @UserId AND book_id = @BookId";
            return await connection.QueryFirstOrDefaultAsync<Favorite>(sql, new { UserId = userId, BookId = bookId });
        }

        public async Task<int> Add(int userId, int bookId)
        {
            using var connection = GetConnection();
            var sql = @"INSERT INTO favorites (user_id, book_id)
                        VALUES (@UserId, @BookId);
                        SELECT LAST_INSERT_ID();";
            return await connection.ExecuteScalarAsync<int>(sql, new { UserId = userId, BookId = bookId });
        }

        public async Task<bool> Delete(int id, int userId)
        {
            using var connection = GetConnection();
            var sql = "DELETE FROM favorites WHERE id = @Id AND user_id = @UserId";
            var rows = await connection.ExecuteAsync(sql, new { Id = id, UserId = userId });
            return rows > 0;
        }

        public async Task<bool> DeleteByBookId(int userId, int bookId)
        {
            using var connection = GetConnection();
            var sql = "DELETE FROM favorites WHERE user_id = @UserId AND book_id = @BookId";
            var rows = await connection.ExecuteAsync(sql, new { UserId = userId, BookId = bookId });
            return rows > 0;
        }
    }
}
