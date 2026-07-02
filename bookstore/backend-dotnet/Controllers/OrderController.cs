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
    public class OrderController : ControllerBase
    {
        private readonly OrderRepository _orderRepository;
        private readonly OrderItemRepository _orderItemRepository;
        private readonly BookRepository _bookRepository;
        private readonly CartRepository _cartRepository;

        public OrderController(
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            BookRepository bookRepository,
            CartRepository cartRepository)
        {
            _orderRepository = orderRepository;
            _orderItemRepository = orderItemRepository;
            _bookRepository = bookRepository;
            _cartRepository = cartRepository;
        }

        private int GetUserId()
        {
            return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        }

        [HttpGet("my")]
        public async Task<IActionResult> GetMyOrders([FromQuery] int page = 1, [FromQuery] int limit = 10, [FromQuery] string? status = null)
        {
            var userId = GetUserId();
            var orders = await _orderRepository.GetByUserId(userId, page, limit, status);
            var total = await _orderRepository.GetUserOrderCount(userId, status);

            return Ok(ApiResponse<object>.SuccessResponse(new
            {
                orders,
                total,
                page,
                limit
            }));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetOrder(int id)
        {
            var userId = GetUserId();
            var userRole = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;

            Order? order;
            if (userRole == "admin")
            {
                order = await _orderRepository.GetByIdAdmin(id);
            }
            else
            {
                order = await _orderRepository.GetById(id, userId);
            }

            if (order == null)
            {
                return NotFound(ApiResponse<object>.ErrorResponse("订单不存在"));
            }

            var items = await _orderItemRepository.GetByOrderId(id);

            return Ok(ApiResponse<object>.SuccessResponse(new
            {
                order,
                items
            }));
        }

        [HttpPost]
        public async Task<IActionResult> CreateOrder([FromBody] CreateOrderDto dto)
        {
            var userId = GetUserId();

            decimal totalAmount = 0;
            var orderItems = new List<OrderItem>();

            // 如果提供了购物车ID，从购物车获取商品信息
            if (dto.CartItemIds != null && dto.CartItemIds.Count > 0)
            {
                var cartItems = await _cartRepository.GetByUserId(userId);
                var selectedCartItems = cartItems.Where(c => dto.CartItemIds.Contains(c.Id)).ToList();

                if (selectedCartItems.Count == 0)
                {
                    return BadRequest(ApiResponse<object>.ErrorResponse("购物车商品不存在"));
                }

                foreach (var cartItem in selectedCartItems)
                {
                    var book = await _bookRepository.GetById(cartItem.BookId);
                    if (book == null)
                    {
                        return NotFound(ApiResponse<object>.ErrorResponse($"图书ID {cartItem.BookId} 不存在"));
                    }

                    if (book.Stock < cartItem.Quantity)
                    {
                        return BadRequest(ApiResponse<object>.ErrorResponse($"图书《{book.Title}》库存不足"));
                    }

                    var subtotal = book.Price * cartItem.Quantity;
                    totalAmount += subtotal;
                    orderItems.Add(new OrderItem
                    {
                        BookId = cartItem.BookId,
                        BookTitle = book.Title,
                        Quantity = cartItem.Quantity,
                        BookPrice = book.Price,
                        Subtotal = subtotal
                    });
                }
            }
            // 否则使用直接提供的订单项
            else if (dto.Items != null && dto.Items.Count > 0)
            {
                foreach (var item in dto.Items)
                {
                    var book = await _bookRepository.GetById(item.BookId);
                    if (book == null)
                    {
                        return NotFound(ApiResponse<object>.ErrorResponse($"图书ID {item.BookId} 不存在"));
                    }

                    if (book.Stock < item.Quantity)
                    {
                        return BadRequest(ApiResponse<object>.ErrorResponse($"图书《{book.Title}》库存不足"));
                    }

                    var subtotal = book.Price * item.Quantity;
                    totalAmount += subtotal;
                    orderItems.Add(new OrderItem
                    {
                        BookId = item.BookId,
                        BookTitle = book.Title,
                        Quantity = item.Quantity,
                        BookPrice = book.Price,
                        Subtotal = subtotal
                    });
                }
            }
            else
            {
                return BadRequest(ApiResponse<object>.ErrorResponse("订单项不能为空"));
            }

            var orderNo = $"ORD{DateTime.Now:yyyyMMddHHmmss}{new Random().Next(1000, 9999)}";
            var order = new Order
            {
                OrderNo = orderNo,
                UserId = userId,
                TotalAmount = totalAmount,
                Status = "pending",
                ReceiverName = dto.ReceiverName,
                ReceiverPhone = dto.ReceiverPhone,
                ReceiverAddress = dto.ReceiverAddress,
                Remark = dto.Remark,
                CreatedAt = DateTime.Now,
                UpdatedAt = DateTime.Now
            };

            var orderId = await _orderRepository.Create(order);

            foreach (var item in orderItems)
            {
                item.OrderId = orderId;
            }

            await _orderItemRepository.CreateBatch(orderItems);

            if (dto.CartItemIds != null && dto.CartItemIds.Count > 0)
            {
                await _cartRepository.DeleteByIds(dto.CartItemIds, userId);
            }

            return Ok(ApiResponse<object>.SuccessResponse(new
            {
                orderId,
                orderNo
            }, "订单创建成功"));
        }

        [HttpPut("{id}/cancel")]
        public async Task<IActionResult> CancelOrder(int id)
        {
            var userId = GetUserId();
            var order = await _orderRepository.GetById(id, userId);

            if (order == null)
            {
                return NotFound(ApiResponse<object>.ErrorResponse("订单不存在"));
            }

            if (order.Status != "pending")
            {
                return BadRequest(ApiResponse<object>.ErrorResponse("只能取消待支付的订单"));
            }

            var success = await _orderRepository.UpdateStatus(id, userId, "cancelled");
            if (!success)
            {
                return BadRequest(ApiResponse<object>.ErrorResponse("取消失败"));
            }

            return Ok(ApiResponse<object>.SuccessResponse(null, "订单已取消"));
        }

        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateOrderStatus(int id, [FromBody] UpdateOrderStatusDto dto)
        {
            var userId = GetUserId();
            var order = await _orderRepository.GetById(id, userId);

            if (order == null)
            {
                return NotFound(ApiResponse<object>.ErrorResponse("订单不存在"));
            }

            if (order.Status != "pending" || dto.Status != "paid")
            {
                return BadRequest(ApiResponse<object>.ErrorResponse("无效的状态更新"));
            }

            var success = await _orderRepository.UpdateStatusWithPayment(id, userId, dto.Status);
            if (!success)
            {
                return BadRequest(ApiResponse<object>.ErrorResponse("更新失败"));
            }

            // 扣减库存
            var items = await _orderItemRepository.GetByOrderId(id);
            foreach (var item in items)
            {
                await _bookRepository.UpdateStock(item.BookId, -item.Quantity);
            }

            return Ok(ApiResponse<object>.SuccessResponse(null, "支付成功"));
        }

        [Authorize(Roles = "admin")]
        [HttpGet]
        public async Task<IActionResult> GetAllOrders(
            [FromQuery] int page = 1,
            [FromQuery] int limit = 10,
            [FromQuery] string? keyword = null,
            [FromQuery] string? status = null)
        {
            var orders = await _orderRepository.GetAll(page, limit, keyword, status);
            var total = await _orderRepository.GetTotalCount(keyword, status);

            return Ok(ApiResponse<object>.SuccessResponse(new
            {
                orders,
                total,
                page,
                limit
            }));
        }

        [Authorize(Roles = "admin")]
        [HttpPut("admin/{id}/status")]
        public async Task<IActionResult> AdminUpdateOrderStatus(int id, [FromBody] UpdateOrderStatusDto dto)
        {
            var success = await _orderRepository.AdminUpdateStatus(id, dto.Status);
            if (!success)
            {
                return BadRequest(ApiResponse<object>.ErrorResponse("更新失败"));
            }

            return Ok(ApiResponse<object>.SuccessResponse(null, "更新成功"));
        }
    }
}
