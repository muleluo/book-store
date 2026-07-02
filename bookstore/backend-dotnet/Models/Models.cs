namespace BookstoreAPI.NET.Models
{
    public class User
    {
        public int Id { get; set; }
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public string? RealName { get; set; }
        public string? Address { get; set; }
        public string Role { get; set; } = "user";
        public int Status { get; set; } = 1;
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class Book
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Author { get; set; } = string.Empty;
        public string? Publisher { get; set; }
        public string? Isbn { get; set; }
        public int? CategoryId { get; set; }
        public decimal Price { get; set; }
        public int Stock { get; set; }
        public string? CoverImage { get; set; }
        public string? Description { get; set; }
        public DateTime? PublishDate { get; set; }
        public int? Pages { get; set; }
        public int Status { get; set; } = 1;
        public int Sales { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public string? CategoryName { get; set; }
    }

    public class Category
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int SortOrder { get; set; }
        public int Status { get; set; } = 1;
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }
}
