using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using BookstoreAPI.NET.Repositories;
using System.Security.Claims;

namespace BookstoreAPI.NET.Controllers
{
    [ApiController]
    [Route("api/admin")]
    [Authorize(Roles = "admin")]
    public class AdminController : ControllerBase
    {
        private readonly UserRepository _userRepository;
        private readonly BookRepository _bookRepository;
        private readonly OrderRepository _orderRepository;

        public AdminController(
            UserRepository userRepository,
            BookRepository bookRepository,
            OrderRepository orderRepository)
        {
            _userRepository = userRepository;
            _bookRepository = bookRepository;
            _orderRepository = orderRepository;
        }

        [HttpGet("dashboard")]
        public async Task<IActionResult> GetDashboardStats()
        {
            var stats = await _orderRepository.GetDashboardStats();
            var topBooks = await _bookRepository.GetTopSelling(10);
            var recentOrders = await _orderRepository.GetRecentOrders(10);

            return Ok(new
            {
                stats = stats,
                top_books = topBooks,
                recent_orders = recentOrders
            });
        }
    }
}
