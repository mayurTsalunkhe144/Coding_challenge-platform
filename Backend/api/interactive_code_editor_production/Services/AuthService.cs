using InteractiveCodeEditor.Api.DTOs.Auth;
using InteractiveCodeEditor.Api.Models;
using InteractiveCodeEditor.Api.Repositories;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Services
{
    public class AuthService : IAuthService
    {
        private readonly IUserRepository _users;
        private readonly IRefreshTokenRepository _refresh;
        private readonly string _jwtKey;

        public AuthService(IUserRepository users, IRefreshTokenRepository refresh, IConfiguration config)
        {
            _users = users;
            _refresh = refresh;
            _jwtKey = config["Jwt:Key"] ?? "ChangeThisSecret";
        }

        public async Task<LoginResponseDto> RegisterAsync(RegisterDto dto)
        {
            if (!string.Equals(dto.Password, dto.ConfirmPassword, StringComparison.Ordinal))
                throw new Exception("Passwords do not match");

            var usernameExists = await _users.GetByUsernameAsync(dto.Username);
            if (usernameExists != null)
                throw new Exception("Username already exists");

            var emailExists = await _users.GetByEmailAsync(dto.Email);
            if (emailExists != null)
                throw new Exception("Email already exists");

            var user = new User
            {
                Username = dto.Username,
                Email = dto.Email,
                PasswordHash = dto.Password,
                Role = "User"
            };

            await _users.AddAsync(user);
            await _users.SaveChangesAsync();

            var token = GenerateJwt(user);
            return new LoginResponseDto
            {
                UserId = user.Id,
                Username = user.Username,
                Role = user.Role,
                Token = token
            };
        }

        public async Task<LoginResponseDto> LoginAsync(LoginDto dto)
        {
            var user = await _users.GetByEmailAsync(dto.Email);
            if (user == null || user.PasswordHash != dto.Password)
                throw new Exception("Invalid email or password");

            var token = GenerateJwt(user);
            return new LoginResponseDto
            {
                UserId = user.Id,
                Username = user.Username,
                Role = user.Role,
                Token = token
            };
        }

        public async Task<LoginResponseDto?> RefreshTokenAsync(string refreshToken)
        {
            var rt = await _refresh.GetByTokenAsync(refreshToken);
            if (rt == null || rt.Revoked || rt.ExpiresAt < DateTime.UtcNow)
                return null;

            var user = await _users.GetByIdAsync(rt.UserId);
            if (user == null)
                return null;

            var token = GenerateJwt(user);

            return new LoginResponseDto
            {
                UserId = user.Id,
                Username = user.Username,
                Role = user.Role,
                Token = token
            };
        }

        private string GenerateJwt(User user)
        {
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwtKey));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.Role, user.Role)
            };

            var token = new JwtSecurityToken(
                issuer: "InteractiveCodeEditor",
                audience: "InteractiveCodeEditor",
                claims: claims,
                expires: DateTime.UtcNow.AddHours(3),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
