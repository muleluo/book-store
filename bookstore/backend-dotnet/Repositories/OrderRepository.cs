using Dapper;
using MySql.Data.MySqlClient;
using BookstoreAPI.NET.Models;

namespace BookstoreAPI.NET.Repositories
{
    public class OrderRepository
    {
        private readonly string _connectionString;

        public OrderRepository(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        private MySqlConnection GetConnection()
        {
            return new MySqlConnection(_connectionString);
        }

        public async Task<IEnumerable<Order>> GetByUserId(int userId, int page, int limit, string? status = null)
        {
            using var connection = GetConnection();
            var offset = (page - 1) * limit;
            var sql = @"SELECT id as Id, order_no as OrderNo, user_id as UserId,
                        total_amount as TotalAmount, status as Status,
                        receiver_name as ReceiverName, receiver_phone as ReceiverPhone,
                        receiver_address as ReceiverAddress, remark as Remark,
                        payment_method as PaymentMethod, payment_time as PaymentTime,
                        ship_time as ShipTime, shipping_company as ShippingCompany,
                        tracking_number as TrackingNumber, complete_time as CompleteTime,
                        created_at as CreatedAt, updated_at as UpdatedAt
                        FROM orders
                        WHERE user_id = @UserId";

            if (!string.IsNullOrEmpty(status))
            {
                sql += " AND status = @Status";
            }

            sql += @" ORDER BY created_at DESC
                     LIMIT @Limit OFFSET @Offset";

            return await connection.QueryAsync<Order>(sql, new { UserId = userId, Status = status, Limit = limit, Offset = offset });
        }

        public async Task<int> GetUserOrderCount(int userId, string? status = null)
        {
            using var connection = GetConnection();
            var sql = "SELECT COUNT(*) FROM orders WHERE user_id = @UserId";

            if (!string.IsNullOrEmpty(status))
            {
                sql += " AND status = @Status";
            }

            return await connection.ExecuteScalarAsync<int>(sql, new { UserId = userId, Status = status });
        }

        public async Task<Order?> GetById(int id, int userId)
        {
            using var connection = GetConnection();
            var sql = @"SELECT id as Id, order_no as OrderNo, user_id as UserId,
                        total_amount as TotalAmount, status as Status,
                        receiver_name as ReceiverName, receiver_phone as ReceiverPhone,
                        receiver_address as ReceiverAddress, remark as Remark,
                        payment_method as PaymentMethod, payment_time as PaymentTime,
                        ship_time as ShipTime, shipping_company as ShippingCompany,
                        tracking_number as TrackingNumber, complete_time as CompleteTime,
                        created_at as CreatedAt, updated_at as UpdatedAt
                        FROM orders WHERE id = @Id AND user_id = @UserId";
            return await connection.QueryFirstOrDefaultAsync<Order>(sql, new { Id = id, UserId = userId });
        }

        public async Task<Order?> GetByIdAdmin(int id)
        {
            using var connection = GetConnection();
            var sql = @"SELECT o.id as Id, o.order_no as OrderNo, o.user_id as UserId,
                        o.total_amount as TotalAmount, o.status as Status,
                        o.receiver_name as ReceiverName, o.receiver_phone as ReceiverPhone,
                        o.receiver_address as ReceiverAddress, o.remark as Remark,
                        o.payment_method as PaymentMethod, o.payment_time as PaymentTime,
                        o.ship_time as ShipTime, o.complete_time as CompleteTime,
                        o.created_at as CreatedAt, o.updated_at as UpdatedAt,
                        u.username as Username
                        FROM orders o
                        LEFT JOIN users u ON o.user_id = u.id
                        WHERE o.id = @Id";
            return await connection.QueryFirstOrDefaultAsync<Order>(sql, new { Id = id });
        }

        public async Task<int> Create(Order order)
        {
            using var connection = GetConnection();
            var sql = @"INSERT INTO orders (order_no, user_id, total_amount, status, receiver_name,
                        receiver_phone, receiver_address, remark, payment_method)
                        VALUES (@OrderNo, @UserId, @TotalAmount, @Status, @ReceiverName,
                        @ReceiverPhone, @ReceiverAddress, @Remark, @PaymentMethod);
                        SELECT LAST_INSERT_ID();";
            return await connection.ExecuteScalarAsync<int>(sql, order);
        }

        public async Task<bool> UpdateStatus(int id, int userId, string status)
        {
            using var connection = GetConnection();
            var sql = "UPDATE orders SET status = @Status, updated_at = NOW() WHERE id = @Id AND user_id = @UserId";
            var rows = await connection.ExecuteAsync(sql, new { Id = id, UserId = userId, Status = status });
            return rows > 0;
        }

        public async Task<bool> UpdateStatusWithPayment(int id, int userId, string status)
        {
            using var connection = GetConnection();
            var sql = "UPDATE orders SET status = @Status, payment_time = NOW(), updated_at = NOW() WHERE id = @Id AND user_id = @UserId";
            var rows = await connection.ExecuteAsync(sql, new { Id = id, UserId = userId, Status = status });
            return rows > 0;
        }

        public async Task<IEnumerable<Order>> GetAll(int page, int limit, string? keyword, string? status)
        {
            using var connection = GetConnection();
            var offset = (page - 1) * limit;
            var sql = @"SELECT o.id as Id, o.order_no as OrderNo, o.user_id as UserId,
                        o.total_amount as TotalAmount, o.status as Status,
                        o.receiver_name as ReceiverName, o.receiver_phone as ReceiverPhone,
                        o.receiver_address as ReceiverAddress, o.remark as Remark,
                        o.payment_method as PaymentMethod, o.payment_time as PaymentTime,
                        o.ship_time as ShipTime, o.shipping_company as ShippingCompany,
                        o.tracking_number as TrackingNumber, o.complete_time as CompleteTime,
                        o.created_at as CreatedAt, o.updated_at as UpdatedAt,
                        u.username as Username
                        FROM orders o
                        LEFT JOIN users u ON o.user_id = u.id
                        WHERE (@Keyword IS NULL OR o.order_no LIKE @KeywordPattern OR o.receiver_name LIKE @KeywordPattern)
                        AND (@Status IS NULL OR o.status = @Status)
                        ORDER BY o.created_at DESC
                        LIMIT @Limit OFFSET @Offset";
            return await connection.QueryAsync<Order>(sql, new
            {
                Keyword = keyword,
                KeywordPattern = $"%{keyword}%",
                Status = status,
                Limit = limit,
                Offset = offset
            });
        }

        public async Task<int> GetTotalCount(string? keyword, string? status)
        {
            using var connection = GetConnection();
            var sql = @"SELECT COUNT(*) FROM orders
                        WHERE (@Keyword IS NULL OR order_no LIKE @KeywordPattern OR receiver_name LIKE @KeywordPattern)
                        AND (@Status IS NULL OR status = @Status)";
            return await connection.ExecuteScalarAsync<int>(sql, new
            {
                Keyword = keyword,
                KeywordPattern = $"%{keyword}%",
                Status = status
            });
        }

        public async Task<bool> AdminUpdateStatus(int id, string status)
        {
            using var connection = GetConnection();
            var sql = "UPDATE orders SET status = @Status, updated_at = NOW() WHERE id = @Id";
            var rows = await connection.ExecuteAsync(sql, new { Id = id, Status = status });
            return rows > 0;
        }

        public async Task<Dictionary<string, object>> GetDashboardStats()
        {
            using var connection = GetConnection();

            var totalSalesSql = "SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE status != 'cancelled'";
            var totalOrdersSql = "SELECT COUNT(*) FROM orders";
            var todaySalesSql = "SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE DATE(created_at) = CURDATE() AND status != 'cancelled'";
            var todayOrdersSql = "SELECT COUNT(*) FROM orders WHERE DATE(created_at) = CURDATE()";
            var pendingOrdersSql = "SELECT COUNT(*) FROM orders WHERE status = 'pending'";

            var totalSales = await connection.ExecuteScalarAsync<decimal>(totalSalesSql);
            var totalOrders = await connection.ExecuteScalarAsync<int>(totalOrdersSql);
            var todaySales = await connection.ExecuteScalarAsync<decimal>(todaySalesSql);
            var todayOrders = await connection.ExecuteScalarAsync<int>(todayOrdersSql);
            var pendingOrders = await connection.ExecuteScalarAsync<int>(pendingOrdersSql);

            var totalUsersSql = "SELECT COUNT(*) FROM users";
            var totalBooksSql = "SELECT COUNT(*) FROM books WHERE status = 1";
            var lowStockBooksSql = "SELECT COUNT(*) FROM books WHERE stock < 10 AND status = 1";

            var totalUsers = await connection.ExecuteScalarAsync<int>(totalUsersSql);
            var totalBooks = await connection.ExecuteScalarAsync<int>(totalBooksSql);
            var lowStockBooks = await connection.ExecuteScalarAsync<int>(lowStockBooksSql);

            return new Dictionary<string, object>
            {
                { "total_sales", totalSales },
                { "total_orders", totalOrders },
                { "today_sales", todaySales },
                { "today_orders", todayOrders },
                { "pending_orders", pendingOrders },
                { "total_users", totalUsers },
                { "total_books", totalBooks },
                { "low_stock_books", lowStockBooks }
            };
        }

        public async Task<IEnumerable<Order>> GetRecentOrders(int limit)
        {
            using var connection = GetConnection();
            var sql = @"SELECT o.*, u.username as Username
                        FROM orders o
                        LEFT JOIN users u ON o.user_id = u.id
                        ORDER BY o.created_at DESC
                        LIMIT @Limit";
            return await connection.QueryAsync<Order>(sql, new { Limit = limit });
        }
    }
}
