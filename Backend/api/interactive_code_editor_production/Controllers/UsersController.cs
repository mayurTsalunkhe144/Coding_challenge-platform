using InteractiveCodeEditor.Api.DTOs.Users;
using InteractiveCodeEditor.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly IUserService _users;
        private readonly ISubmissionService _subs;
        private readonly ICloudinaryService _cloudinary;

        public UsersController(IUserService users, ISubmissionService subs, ICloudinaryService cloudinary)
        {
            _users = users;
            _subs = subs;
            _cloudinary = cloudinary;
        }

        [HttpGet("username/{username}")]
        public async Task<IActionResult> GetByUsername(string username)
        {
            try
            {
                Console.WriteLine($"GetByUsername called with: {username}");
                var user = await _users.GetByUsernameAsync(username);
                Console.WriteLine($"User found: {user?.Username ?? "null"}");
                if (user == null)
                    return Ok(new { success = false, error = "User not found" });

                return Ok(new { success = true, data = user });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in GetByUsername: {ex.Message}");
                return Ok(new { success = false, error = ex.Message });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> Get(Guid id)
        {
            try
            {
                var user = await _users.GetByIdAsync(id);
                if (user == null)
                    return Ok(new { success = false, error = "User not found" });

                return Ok(new { success = true, data = user });
            }
            catch (Exception ex)
            {
                return Ok(new { success = false, error = ex.Message });
            }
        }

        [Authorize]
        [HttpGet("me/submissions")]
        public async Task<IActionResult> MySubmissions()
        {
            try
            {
                var userId = Guid.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);

                var list = await _subs.ListByUserAsync(userId);

                return Ok(new { success = true, data = list });
            }
            catch (Exception ex)
            {
                return Ok(new { success = false, error = ex.Message });
            }
        }

        [Authorize]
        [HttpGet("profile")]
        public async Task<IActionResult> Profile()
        {
            try
            {
                var userId = Guid.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
                var user = await _users.GetByIdAsync(userId);
                if (user == null)
                    return Ok(new { success = false, error = "User not found" });

                return Ok(new
                {
                    success = true,
                    data = new UserProfileDto
                    {
                        Username = user.Username,
                        Email = user.Email,
                        XP = user.XP,
                        Level = user.Level,
                        ProfileImage = user.ProfileImage
                    }
                });
            }
            catch (Exception ex)
            {
                return Ok(new { success = false, error = ex.Message });
            }
        }

        [Authorize]
        [HttpPut("profile")]
        public async Task<IActionResult> UpdateProfile([FromBody] UserProfileDto dto)
        {
            try
            {
                var userId = Guid.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
                var updated = await _users.UpdateProfileAsync(userId, dto.Username, dto.Email);
                if (updated == null)
                    return Ok(new { success = false, error = "User not found" });

                return Ok(new
                {
                    success = true,
                    data = new UserProfileDto
                    {
                        Username = updated.Username,
                        Email = updated.Email,
                        XP = updated.XP,
                        Level = updated.Level,
                        ProfileImage = updated.ProfileImage
                    }
                });
            }
            catch (Exception ex)
            {
                return Ok(new { success = false, error = ex.Message });
            }
        }

        [Authorize]
        [HttpPost("profile/picture")]
        public async Task<IActionResult> UploadProfilePicture(IFormFile file)
        {
            try
            {
                if (file == null || file.Length == 0)
                    return Ok(new { success = false, error = "No file provided" });

                var allowedTypes = new[] { "image/jpeg", "image/jpg", "image/png", "image/webp" };
                if (!allowedTypes.Contains(file.ContentType))
                    return Ok(new { success = false, error = "Invalid file type. Only JPEG, PNG, and WebP are allowed." });

                if (file.Length > 5 * 1024 * 1024) // 5MB limit
                    return Ok(new { success = false, error = "File size must be less than 5MB" });

                var userId = Guid.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
                var imageUrl = await _cloudinary.UploadImageAsync(file);
                var updated = await _users.UpdateProfileImageAsync(userId, imageUrl);

                if (updated == null)
                    return Ok(new { success = false, error = "User not found" });

                return Ok(new { success = true, data = new { profileImage = imageUrl } });
            }
            catch (Exception ex)
            {
                return Ok(new { success = false, error = ex.Message });
            }
        }
    }
}
