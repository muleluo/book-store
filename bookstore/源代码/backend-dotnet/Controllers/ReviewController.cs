using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using BookstoreAPI.NET.Models;
using BookstoreAPI.NET.DTOs;
using BookstoreAPI.NET.Repositories;
using System.Security.Claims;

namespace BookstoreAPI.NET.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ReviewController : ControllerBase
    {
        private readonly ReviewRepository _reviewRepository;
        private readonly BookRepository _bookRepository;

        public ReviewController(ReviewRepository reviewRepository, BookRepository bookRepository)
        {
            _reviewRepository = reviewRepository;
            _bookRepository = bookRepository;
        }

        private int GetUserId()
        {
            return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        }

        [AllowAnonymous]
        [HttpGet("book/{bookId}")]
        public async Task<IActionResult> GetReviews(int bookId, [FromQuery] int page = 1, [FromQuery] int limit = 10)
        {
            var reviews = await _reviewRepository.GetByBookId(bookId, page, limit);
            var total = await _reviewRepository.GetBookReviewCount(bookId);

            return Ok(new
            {
                data = reviews,
                total,
                page,
                limit
            });
        }

        [HttpPost]
        public async Task<IActionResult> CreateReview([FromBody] CreateReviewDto dto)
        {
            var userId = GetUserId();

            var book = await _bookRepository.GetById(dto.BookId);
            if (book == null)
            {
                return NotFound(new { message = "图书不存在" });
            }

            var existingReview = await _reviewRepository.GetByUserAndBook(userId, dto.BookId);
            if (existingReview != null)
            {
                return BadRequest(new { message = "您已经评价过该图书" });
            }

            var review = new Review
            {
                UserId = userId,
                BookId = dto.BookId,
                Rating = dto.Rating,
                Content = dto.Content,
                CreatedAt = DateTime.Now,
                UpdatedAt = DateTime.Now
            };

            var reviewId = await _reviewRepository.Create(review);

            return Ok(new
            {
                message = "评价成功",
                id = reviewId
            });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteReview(int id)
        {
            var userId = GetUserId();
            var success = await _reviewRepository.Delete(id, userId);

            if (!success)
            {
                return BadRequest(new { message = "删除失败" });
            }

            return Ok(new { message = "删除成功" });
        }
    }
}
