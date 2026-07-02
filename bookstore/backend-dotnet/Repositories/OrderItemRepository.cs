using Dapper;
using MySql.Data.MySqlClient;
using BookstoreAPI.NET.Models;

namespace BookstoreAPI.NET.Repositories
{
    public class OrderItemRepository
    {
        private readonly string _connectionString;

        public OrderItemRepository(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        private MySqlConnection GetConnection()
        {
            return new MySqlConnection(_connectionString);
        }

        public async Task<IEnumerable<OrderItem>> GetByOrderId(int orderId)
        {
            using var connection = GetConnection();
            var sql = @"SELECT oi.id as Id, oi.order_id as OrderId, oi.book_id as BookId,
                        oi.quantity as Quantity, oi.book_price as BookPrice, oi.subtotal as Subtotal,
                        oi.created_at as CreatedAt, oi.book_title as BookTitle, b.cover_image as CoverImage
                        FROM order_items oi
                        JOIN books b ON oi.book_id = b.id
                        WHERE oi.order_id = @OrderId";
            return await connection.QueryAsync<OrderItem>(sql, new { OrderId = orderId });
        }

        public async Task<int> Create(OrderItem orderItem)
        {
            using var connection = GetConnection();
            var sql = @"INSERT INTO order_items (order_id, book_id, book_title, book_price, quantity, subtotal)
                        VALUES (@OrderId, @BookId, @BookTitle, @BookPrice, @Quantity, @Subtotal);
                        SELECT LAST_INSERT_ID();";
            return await connection.ExecuteScalarAsync<int>(sql, orderItem);
        }

        public async Task<bool> CreateBatch(List<OrderItem> orderItems)
        {
            using var connection = GetConnection();
            var sql = @"INSERT INTO order_items (order_id, book_id, book_title, book_price, quantity, subtotal)
                        VALUES (@OrderId, @BookId, @BookTitle, @BookPrice, @Quantity, @Subtotal)";
            var rows = await connection.ExecuteAsync(sql, orderItems);
            return rows > 0;
        }
    }
}
