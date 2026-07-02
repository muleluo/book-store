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
    public class CartController : ControllerBase
    {
        private readonly CartRepository _cartRepository;
        private readonly BookRepository _bookRepository;

        public CartController(CartRepository cartRepository, BookRepository bookRepository)
        {
            _cartRepository = cartRepository;
            _bookRepository = bookRepository;
        }

        private int GetUserId()
        {
            return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        }

        [HttpGet]
        public async Task<IActionResult> GetCart()
        {
            var userId = GetUserId();
            var cartItems = await _cartRepository.GetByUserId(userId);
            var itemsList = cartItems.ToList();

            // 转换为前端期望的格式
            var items = itemsList.Select(item => new
            {
                id = item.Id,
                book_id = item.BookId,
                quantity = item.Quantity,
                title = item.BookTitle,
                author = item.Author,
                price = item.BookPrice,
                cover_image = item.CoverImage,
                stock = item.Stock,
                created_at = item.CreatedAt
            }).ToList();

            // 计算总金额
            var totalAmount = itemsList.Sum(item => (item.BookPrice ?? 0) * item.Quantity);

            return Ok(new
            {
                items = items,
                total_amount = totalAmount
            });
        }

        [HttpPost]
        public async Task<IActionResult> AddToCart([FromBody] AddToCartDto dto)
        {
            var userId = GetUserId();

            var book = await _bookRepository.GetById(dto.BookId);
            if (book == null)
            {
                return NotFound(new { message = "图书不存在" });
            }

            if (book.Stock < dto.Quantity)
            {
                return BadRequest(new { message = "库存不足" });
            }

            var existingItem = await _cartRepository.GetByUserAndBook(userId, dto.BookId);
            if (existingItem != null)
            {
                var newQuantity = existingItem.Quantity + dto.Quantity;
                if (newQuantity > book.Stock)
                {
                    return BadRequest(new { message = "库存不足" });
                }

                var success = await _cartRepository.UpdateQuantity(existingItem.Id, newQuantity);
                if (!success)
                {
                    return BadRequest(new { message = "添加失败" });
                }

                return Ok(new { message = "添加成功" });
            }

            var cartId = await _cartRepository.Add(userId, dto.BookId, dto.Quantity);
            return Ok(new
            {
                message = "添加成功",
                id = cartId
            });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateQuantity(int id, [FromBody] UpdateCartDto dto)
        {
            var userId = GetUserId();

            // 先通过id获取购物车项
            var cartItems = await _cartRepository.GetByUserId(userId);
            var cartItem = cartItems.FirstOrDefault(c => c.Id == id);

            if (cartItem == null)
            {
                return NotFound(new { message = "购物车项不存在" });
            }

            var book = await _bookRepository.GetById(cartItem.BookId);
            if (book == null)
            {
                return NotFound(new { message = "图书不存在" });
            }

            if (dto.Quantity > book.Stock)
            {
                return BadRequest(new { message = "库存不足" });
            }

            var success = await _cartRepository.UpdateQuantity(id, dto.Quantity);
            if (!success)
            {
                return BadRequest(new { message = "更新失败" });
            }

            return Ok(new { message = "更新成功" });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCartItem(int id)
        {
            var userId = GetUserId();
            var success = await _cartRepository.Delete(id, userId);

            if (!success)
            {
                return BadRequest(new { message = "删除失败" });
            }

            return Ok(new { message = "删除成功" });
        }

        [HttpDelete]
        public async Task<IActionResult> ClearCart()
        {
            var userId = GetUserId();
            var success = await _cartRepository.Clear(userId);

            if (!success)
            {
                return BadRequest(new { message = "清空失败" });
            }

            return Ok(new { message = "清空成功" });
        }

        [HttpPost("delete-batch")]
        public async Task<IActionResult> DeleteBatch([FromBody] DeleteCartItemsDto dto)
        {
            var userId = GetUserId();
            var success = await _cartRepository.DeleteByIds(dto.Ids, userId);

            if (!success)
            {
                return BadRequest(new { message = "删除失败" });
            }

            return Ok(new { message = "删除成功" });
        }
    }
}
