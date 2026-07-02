using Dapper;
using MySql.Data.MySqlClient;
using BookstoreAPI.NET.Models;

namespace BookstoreAPI.NET.Repositories
{
    public class UserRepository
    {
        private readonly string _connectionString;

        public UserRepository(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        private MySqlConnection GetConnection()
        {
            return new MySqlConnection(_connectionString);
        }

        public async Task<User?> GetByUsername(string username)
        {
            using var connection = GetConnection();
            var sql = "SELECT * FROM users WHERE username = @Username";
            return await connection.QueryFirstOrDefaultAsync<User>(sql, new { Username = username });
        }

        public async Task<User?> GetByEmail(string email)
        {
            using var connection = GetConnection();
            var sql = "SELECT * FROM users WHERE email = @Email";
            return await connection.QueryFirstOrDefaultAsync<User>(sql, new { Email = email });
        }

        public async Task<User?> GetById(int id)
        {
            using var connection = GetConnection();
            var sql = "SELECT * FROM users WHERE id = @Id";
            return await connection.QueryFirstOrDefaultAsync<User>(sql, new { Id = id });
        }

        public async Task<int> Create(User user)
        {
            using var connection = GetConnection();
            var sql = @"INSERT INTO users (username, password, email, phone, real_name, role, status)
                        VALUES (@Username, @Password, @Email, @Phone, @RealName, @Role, @Status);
                        SELECT LAST_INSERT_ID();";
            return await connection.ExecuteScalarAsync<int>(sql, user);
        }

        public async Task<bool> Update(User user)
        {
            using var connection = GetConnection();
            var sql = @"UPDATE users
                        SET email = @Email, phone = @Phone, real_name = @RealName,
                            address = @Address, updated_at = NOW()
                        WHERE id = @Id";
            var rows = await connection.ExecuteAsync(sql, user);
            return rows > 0;
        }

        public async Task<bool> UpdatePassword(int id, string newPassword)
        {
            using var connection = GetConnection();
            var sql = @"UPDATE users SET password = @Password, updated_at = NOW() WHERE id = @Id";
            var rows = await connection.ExecuteAsync(sql, new { Id = id, Password = newPassword });
            return rows > 0;
        }

        public async Task<IEnumerable<User>> GetAll(int page, int limit, string? keyword)
        {
            using var connection = GetConnection();
            var offset = (page - 1) * limit;
            var sql = @"SELECT * FROM users
                        WHERE (@Keyword IS NULL OR username LIKE @KeywordPattern OR email LIKE @KeywordPattern)
                        ORDER BY created_at DESC
                        LIMIT @Limit OFFSET @Offset";
            return await connection.QueryAsync<User>(sql, new
            {
                Keyword = keyword,
                KeywordPattern = $"%{keyword}%",
                Limit = limit,
                Offset = offset
            });
        }

        public async Task<int> GetTotalCount(string? keyword)
        {
            using var connection = GetConnection();
            var sql = @"SELECT COUNT(*) FROM users
                        WHERE (@Keyword IS NULL OR username LIKE @KeywordPattern OR email LIKE @KeywordPattern)";
            return await connection.ExecuteScalarAsync<int>(sql, new
            {
                Keyword = keyword,
                KeywordPattern = $"%{keyword}%"
            });
        }

        public async Task<bool> UpdateStatus(int id, int status)
        {
            using var connection = GetConnection();
            var sql = "UPDATE users SET status = @Status, updated_at = NOW() WHERE id = @Id";
            var rows = await connection.ExecuteAsync(sql, new { Id = id, Status = status });
            return rows > 0;
        }
    }
}
