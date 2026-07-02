using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using BookstoreAPI.NET.Models;
using BookstoreAPI.NET.DTOs;
using BookstoreAPI.NET.Repositories;
using BookstoreAPI.NET.Services;
using System.Security.Claims;

namespace BookstoreAPI.NET.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly UserRepository _userRepository;
        private readonly JwtService _jwtService;
        private readonly PasswordService _passwordService;

        public UserController(UserRepository userRepository, JwtService jwtService, PasswordService passwordService)
        {
            _userRepository = userRepository;
            _jwtService = jwtService;
            _passwordService = passwordService;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto dto)
        {
            var existingUser = await _userRepository.GetByUsername(dto.Username);
            if (existingUser != null)
            {
                return BadRequest(new { message = "用户名已存在" });
            }

            var existingEmail = await _userRepository.GetByEmail(dto.Email);
            if (existingEmail != null)
            {
                return BadRequest(new { message = "邮箱已被注册" });
            }

            var user = new User
            {
                Username = dto.Username,
                Password = _passwordService.HashPassword(dto.Password),
                Email = dto.Email,
                Phone = dto.Phone,
                RealName = dto.RealName,
                Role = "user",
                Status = 1,
                CreatedAt = DateTime.Now,
                UpdatedAt = DateTime.Now
            };

            var userId = await _userRepository.Create(user);
            var token = _jwtService.GenerateToken(userId, user.Username, user.Role);

            return Ok(new
            {
                message = "注册成功",
                token,
                user = new
                {
                    id = userId,
                    username = user.Username,
                    email = user.Email,
                    phone = user.Phone,
                    realName = user.RealName,
                    role = user.Role
                }
            });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            var user = await _userRepository.GetByUsername(dto.Username);
            if (user == null)
            {
                return BadRequest(new { message = "用户名或密码错误" });
            }

            if (!_passwordService.VerifyPassword(dto.Password, user.Password))
            {
                return BadRequest(new { message = "用户名或密码错误" });
            }

            if (user.Status != 1)
            {
                return BadRequest(new { message = "账号已被禁用" });
            }

            var token = _jwtService.GenerateToken(user.Id, user.Username, user.Role);

            return Ok(new
            {
                message = "登录成功",
                token,
                user = new
                {
                    id = user.Id,
                    username = user.Username,
                    email = user.Email,
                    phone = user.Phone,
                    realName = user.RealName,
                    address = user.Address,
                    role = user.Role
                }
            });
        }

        [Authorize]
        [HttpGet("profile")]
        public async Task<IActionResult> GetProfile()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var user = await _userRepository.GetById(userId);

            if (user == null)
            {
                return NotFound(new { message = "用户不存在" });
            }

            return Ok(new
            {
                id = user.Id,
                username = user.Username,
                email = user.Email,
                phone = user.Phone,
                realName = user.RealName,
                address = user.Address,
                role = user.Role,
                createdAt = user.CreatedAt
            });
        }

        [Authorize]
        [HttpPut("profile")]
        public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileDto dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var user = await _userRepository.GetById(userId);

            if (user == null)
            {
                return NotFound(new { message = "用户不存在" });
            }

            user.Email = dto.Email;
            user.Phone = dto.Phone;
            user.RealName = dto.RealName;
            user.Address = dto.Address;

            var success = await _userRepository.Update(user);
            if (!success)
            {
                return BadRequest(new { message = "更新失败" });
            }

            return Ok(new { message = "更新成功" });
        }

        [Authorize]
        [HttpPut("password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var user = await _userRepository.GetById(userId);

            if (user == null)
            {
                return NotFound(new { message = "用户不存在" });
            }

            if (!_passwordService.VerifyPassword(dto.OldPassword, user.Password))
            {
                return BadRequest(new { message = "原密码错误" });
            }

            var newHashedPassword = _passwordService.HashPassword(dto.NewPassword);
            var success = await _userRepository.UpdatePassword(userId, newHashedPassword);

            if (!success)
            {
                return BadRequest(new { message = "修改失败" });
            }

            return Ok(new { message = "密码修改成功" });
        }

        [Authorize(Roles = "admin")]
        [HttpGet("list")]
        public async Task<IActionResult> GetUsers([FromQuery] int page = 1, [FromQuery] int limit = 10, [FromQuery] string? keyword = null)
        {
            var users = await _userRepository.GetAll(page, limit, keyword);
            var total = await _userRepository.GetTotalCount(keyword);

            return Ok(new
            {
                data = users.Select(u => new
                {
                    id = u.Id,
                    username = u.Username,
                    email = u.Email,
                    phone = u.Phone,
                    realName = u.RealName,
                    role = u.Role,
                    status = u.Status,
                    createdAt = u.CreatedAt
                }),
                total,
                page,
                limit
            });
        }

        [Authorize(Roles = "admin")]
        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateUserStatus(int id, [FromBody] UpdateStatusDto dto)
        {
            var success = await _userRepository.UpdateStatus(id, dto.Status);
            if (!success)
            {
                return BadRequest(new { message = "更新失败" });
            }

            return Ok(new { message = "更新成功" });
        }
    }
}
