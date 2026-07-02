using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using BookstoreAPI.NET.Models;
using BookstoreAPI.NET.DTOs;
using BookstoreAPI.NET.Repositories;

namespace BookstoreAPI.NET.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BookController : ControllerBase
    {
        private readonly BookRepository _bookRepository;
        private readonly CategoryRepository _categoryRepository;

        public BookController(BookRepository bookRepository, CategoryRepository categoryRepository)
        {
            _bookRepository = bookRepository;
            _categoryRepository = categoryRepository;
        }

        [HttpGet]
        public async Task<IActionResult> GetBooks(
            [FromQuery] int page = 1,
            [FromQuery] int limit = 12,
            [FromQuery] string? keyword = null,
            [FromQuery] int? categoryId = null,
            [FromQuery] string? sort = "sales",
            [FromQuery] string? order = "desc")
        {
            var books = await _bookRepository.GetAll(page, limit, keyword, categoryId, sort, order);
            var total = await _bookRepository.GetTotalCount(keyword, categoryId);

            return Ok(ApiResponse<object>.SuccessResponse(new
            {
                books,
                total,
                page,
                limit
            }));
        }

        [HttpGet("categories/list")]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _categoryRepository.GetAll();
            return Ok(ApiResponse<IEnumerable<Category>>.SuccessResponse(categories));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetBook(int id)
        {
            var book = await _bookRepository.GetById(id);
            if (book == null)
            {
                return NotFound(new { message = "图书不存在" });
            }

            return Ok(book);
        }

        [HttpGet("recommended")]
        public async Task<IActionResult> GetRecommended([FromQuery] int? bookId = null, [FromQuery] int limit = 6)
        {
            var books = await _bookRepository.GetRecommended(bookId, limit);
            return Ok(books);
        }

        [Authorize(Roles = "admin")]
        [HttpPost]
        public async Task<IActionResult> CreateBook([FromBody] Book book)
        {
            book.CreatedAt = DateTime.Now;
            book.UpdatedAt = DateTime.Now;
            var bookId = await _bookRepository.Create(book);

            return Ok(new
            {
                message = "创建成功",
                id = bookId
            });
        }

        [Authorize(Roles = "admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateBook(int id, [FromBody] Book book)
        {
            book.Id = id;
            var success = await _bookRepository.Update(book);

            if (!success)
            {
                return BadRequest(new { message = "更新失败" });
            }

            return Ok(new { message = "更新成功" });
        }

        [Authorize(Roles = "admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteBook(int id)
        {
            var success = await _bookRepository.Delete(id);

            if (!success)
            {
                return BadRequest(new { message = "删除失败" });
            }

            return Ok(new { message = "删除成功" });
        }
    }
}
