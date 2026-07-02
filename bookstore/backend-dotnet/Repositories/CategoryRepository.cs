using Dapper;
using MySql.Data.MySqlClient;
using BookstoreAPI.NET.Models;

namespace BookstoreAPI.NET.Repositories
{
    public class CategoryRepository
    {
        private readonly string _connectionString;

        public CategoryRepository(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        private MySqlConnection GetConnection()
        {
            return new MySqlConnection(_connectionString);
        }

        public async Task<IEnumerable<Category>> GetAll()
        {
            using var connection = GetConnection();
            var sql = "SELECT * FROM categories ORDER BY id";
            return await connection.QueryAsync<Category>(sql);
        }

        public async Task<Category?> GetById(int id)
        {
            using var connection = GetConnection();
            var sql = "SELECT * FROM categories WHERE id = @Id";
            return await connection.QueryFirstOrDefaultAsync<Category>(sql, new { Id = id });
        }

        public async Task<int> Create(Category category)
        {
            using var connection = GetConnection();
            var sql = @"INSERT INTO categories (name, description)
                        VALUES (@Name, @Description);
                        SELECT LAST_INSERT_ID();";
            return await connection.ExecuteScalarAsync<int>(sql, category);
        }

        public async Task<bool> Update(Category category)
        {
            using var connection = GetConnection();
            var sql = @"UPDATE categories
                        SET name = @Name, description = @Description, updated_at = NOW()
                        WHERE id = @Id";
            var rows = await connection.ExecuteAsync(sql, category);
            return rows > 0;
        }

        public async Task<bool> Delete(int id)
        {
            using var connection = GetConnection();
            var sql = "DELETE FROM categories WHERE id = @Id";
            var rows = await connection.ExecuteAsync(sql, new { Id = id });
            return rows > 0;
        }
    }
}
