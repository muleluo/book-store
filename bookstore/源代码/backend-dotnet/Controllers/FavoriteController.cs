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
    public class FavoriteController : ControllerBase
    {
        private readonly FavoriteRepository _favoriteRepository;
        private readonly BookRepository _bookRepository;

        public FavoriteController(FavoriteRepository favoriteRepository, BookRepository bookRepository)
        {
            _favoriteRepository = favoriteRepository;
            _bookRepository = bookRepository;
        }

        private int GetUserId()
        {
            return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        }

        [HttpGet]
        public async Task<IActionResult> GetFavorites([FromQuery] int page = 1, [FromQuery] int limit = 10)
        {
            var userId = GetUserId();
            var favorites = await _favoriteRepository.GetByUserId(userId, page, limit);
            var total = await _favoriteRepository.GetUserFavoriteCount(userId);

            // 转换为前端期望的格式
            var data = favorites.Select(f => new
            {
                id = f.Id,
                book_id = f.BookId,
                title = f.BookTitle,
                author = f.Author,
                price = f.Price,
                cover_image = f.CoverImage,
                created_at = f.CreatedAt
            }).ToList();

            return Ok(ApiResponse<object>.SuccessResponse(new
            {
                favorites = data,
                total,
                page,
                limit
            }));
        }

        [HttpPost]
        public async Task<IActionResult> AddFavorite([FromBody] AddFavoriteDto dto)
        {
            var userId = GetUserId();

            var book = await _bookRepository.GetById(dto.BookId);
            if (book == null)
            {
                return NotFound(ApiResponse<object>.ErrorResponse("图书不存在"));
            }

            var existing = await _favoriteRepository.GetByUserAndBook(userId, dto.BookId);
            if (existing != null)
            {
                return BadRequest(ApiResponse<object>.ErrorResponse("已经收藏过该图书"));
            }

            var favoriteId = await _favoriteRepository.Add(userId, dto.BookId);

            return Ok(ApiResponse<object>.SuccessResponse(new { id = favoriteId }, "收藏成功"));
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteFavorite(int id)
        {
            var userId = GetUserId();
            var success = await _favoriteRepository.Delete(id, userId);

            if (!success)
            {
                return BadRequest(ApiResponse<object>.ErrorResponse("删除失败"));
            }

            return Ok(ApiResponse<object>.SuccessResponse(null, "取消收藏成功"));
        }

        [HttpDelete("book/{bookId}")]
        public async Task<IActionResult> DeleteByBookId(int bookId)
        {
            var userId = GetUserId();
            var success = await _favoriteRepository.DeleteByBookId(userId, bookId);

            if (!success)
            {
                return BadRequest(ApiResponse<object>.ErrorResponse("删除失败"));
            }

            return Ok(ApiResponse<object>.SuccessResponse(null, "取消收藏成功"));
        }

        [HttpGet("check/{bookId}")]
        public async Task<IActionResult> CheckFavorite(int bookId)
        {
            var userId = GetUserId();
            var favorite = await _favoriteRepository.GetByUserAndBook(userId, bookId);

            return Ok(ApiResponse<object>.SuccessResponse(new
            {
                isFavorite = favorite != null,
                favoriteId = favorite?.Id
            }));
        }
    }
}
