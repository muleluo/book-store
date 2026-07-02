using Dapper;
using MySql.Data.MySqlClient;
using BookstoreAPI.NET.Models;

namespace BookstoreAPI.NET.Repositories
{
    public class CartRepository
    {
        private readonly string _connectionString;

        public CartRepository(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        private MySqlConnection GetConnection()
        {
            return new MySqlConnection(_connectionString);
        }

        public async Task<IEnumerable<Cart>> GetByUserId(int userId)
        {
            using var connection = GetConnection();
            var sql = @"SELECT c.id, c.user_id as UserId, c.book_id as BookId, c.quantity,
                        c.created_at as CreatedAt, c.updated_at as UpdatedAt,
                        b.title as BookTitle, b.author, b.price as BookPrice,
                        b.cover_image as CoverImage, b.stock
                        FROM cart c
                        JOIN books b ON c.book_id = b.id
                        WHERE c.user_id = @UserId
                        ORDER BY c.created_at DESC";
            return await connection.QueryAsync<Cart>(sql, new { UserId = userId });
        }

        public async Task<Cart?> GetByUserAndBook(int userId, int bookId)
        {
            using var connection = GetConnection();
            var sql = "SELECT * FROM cart WHERE user_id = @UserId AND book_id = @BookId";
            return await connection.QueryFirstOrDefaultAsync<Cart>(sql, new { UserId = userId, BookId = bookId });
        }

        public async Task<int> Add(int userId, int bookId, int quantity)
        {
            using var connection = GetConnection();
            var sql = @"INSERT INTO cart (user_id, book_id, quantity)
                        VALUES (@UserId, @BookId, @Quantity);
                        SELECT LAST_INSERT_ID();";
            return await connection.ExecuteScalarAsync<int>(sql, new { UserId = userId, BookId = bookId, Quantity = quantity });
        }

        public async Task<bool> UpdateQuantity(int id, int quantity)
        {
            using var connection = GetConnection();
            var sql = "UPDATE cart SET quantity = @Quantity, updated_at = NOW() WHERE id = @Id";
            var rows = await connection.ExecuteAsync(sql, new { Id = id, Quantity = quantity });
            return rows > 0;
        }

        public async Task<bool> Delete(int id, int userId)
        {
            using var connection = GetConnection();
            var sql = "DELETE FROM cart WHERE id = @Id AND user_id = @UserId";
            var rows = await connection.ExecuteAsync(sql, new { Id = id, UserId = userId });
            return rows > 0;
        }

        public async Task<bool> Clear(int userId)
        {
            using var connection = GetConnection();
            var sql = "DELETE FROM cart WHERE user_id = @UserId";
            var rows = await connection.ExecuteAsync(sql, new { UserId = userId });
            return rows > 0;
        }

        public async Task<bool> DeleteByIds(List<int> ids, int userId)
        {
            using var connection = GetConnection();
            var sql = "DELETE FROM cart WHERE id IN @Ids AND user_id = @UserId";
            var rows = await connection.ExecuteAsync(sql, new { Ids = ids, UserId = userId });
            return rows > 0;
        }
    }
}
