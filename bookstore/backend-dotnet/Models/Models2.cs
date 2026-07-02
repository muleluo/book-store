namespace BookstoreAPI.NET.Models
{
    public class Cart
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public int BookId { get; set; }
        public int Quantity { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public string? BookTitle { get; set; }
        public string? Author { get; set; }
        public decimal? BookPrice { get; set; }
        public string? CoverImage { get; set; }
        public int? Stock { get; set; }
    }

    public class Order
    {
        public int Id { get; set; }
        public string OrderNo { get; set; } = string.Empty;
        public int UserId { get; set; }
        public decimal TotalAmount { get; set; }
        public string Status { get; set; } = "pending";
        public string ReceiverName { get; set; } = string.Empty;
        public string ReceiverPhone { get; set; } = string.Empty;
        public string ReceiverAddress { get; set; } = string.Empty;
        public string? Remark { get; set; }
        public string? PaymentMethod { get; set; }
        public DateTime? PaymentTime { get; set; }
        public DateTime? ShipTime { get; set; }
        public string? ShippingCompany { get; set; }
        public string? TrackingNumber { get; set; }
        public DateTime? CompleteTime { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public string? Username { get; set; }
    }

    public class OrderItem
    {
        public int Id { get; set; }
        public int OrderId { get; set; }
        public int BookId { get; set; }
        public int Quantity { get; set; }
        public decimal BookPrice { get; set; }
        public decimal Subtotal { get; set; }
        public DateTime CreatedAt { get; set; }
        public string? BookTitle { get; set; }
        public string? CoverImage { get; set; }
    }

    public class Review
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public int BookId { get; set; }
        public int Rating { get; set; }
        public string? Content { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public string? Username { get; set; }
    }

    public class Favorite
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public int BookId { get; set; }
        public DateTime CreatedAt { get; set; }
        public string? BookTitle { get; set; }
        public string? Author { get; set; }
        public decimal? Price { get; set; }
        public string? CoverImage { get; set; }
    }
}
