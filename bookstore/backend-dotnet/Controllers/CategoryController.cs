using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using BookstoreAPI.NET.Models;
using BookstoreAPI.NET.Repositories;
using BookstoreAPI.NET.DTOs;

namespace BookstoreAPI.NET.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CategoryController : ControllerBase
    {
        private readonly CategoryRepository _categoryRepository;

        public CategoryController(CategoryRepository categoryRepository)
        {
            _categoryRepository = categoryRepository;
        }

        [HttpGet]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _categoryRepository.GetAll();
            return Ok(ApiResponse<IEnumerable<Category>>.SuccessResponse(categories));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetCategory(int id)
        {
            var category = await _categoryRepository.GetById(id);
            if (category == null)
            {
                return NotFound(ApiResponse<object>.ErrorResponse("分类不存在"));
            }

            return Ok(ApiResponse<Category>.SuccessResponse(category));
        }

        [Authorize(Roles = "admin")]
        [HttpPost]
        public async Task<IActionResult> CreateCategory([FromBody] Category category)
        {
            category.CreatedAt = DateTime.Now;
            category.UpdatedAt = DateTime.Now;
            var categoryId = await _categoryRepository.Create(category);

            return Ok(ApiResponse<object>.SuccessResponse(new { id = categoryId }, "创建成功"));
        }

        [Authorize(Roles = "admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCategory(int id, [FromBody] Category category)
        {
            category.Id = id;
            var success = await _categoryRepository.Update(category);

            if (!success)
            {
                return BadRequest(ApiResponse<object>.ErrorResponse("更新失败"));
            }

            return Ok(ApiResponse<object>.SuccessResponse(null, "更新成功"));
        }

        [Authorize(Roles = "admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            var success = await _categoryRepository.Delete(id);

            if (!success)
            {
                return BadRequest(ApiResponse<object>.ErrorResponse("删除失败"));
            }

            return Ok(ApiResponse<object>.SuccessResponse(null, "删除成功"));
        }
    }
}
