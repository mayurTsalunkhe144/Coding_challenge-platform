using System;
namespace InteractiveCodeEditor.Api.DTOs.Auth
{
    public class RegisterDto { public string Username { get; set; } = string.Empty; public string Email { get; set; } = string.Empty; public string Password { get; set; } = string.Empty; public string ConfirmPassword { get; set; } = string.Empty; }
    public class LoginDto { public string Email { get; set; } = string.Empty; public string Password { get; set; } = string.Empty; }
    public class LoginResponseDto { public Guid UserId { get; set; } public string Token { get; set; } = string.Empty; public string Username { get; set; } = string.Empty; public string Role { get; set; } = string.Empty; }
    public class UserDto { public Guid Id { get; set; } public string Username { get; set; } = string.Empty; public string Role { get; set; } = string.Empty; }
}
