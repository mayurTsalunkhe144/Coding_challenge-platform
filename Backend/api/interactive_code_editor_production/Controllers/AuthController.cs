using InteractiveCodeEditor.Api.DTOs.Auth;
using InteractiveCodeEditor.Api.Services;
using InteractiveCodeEditor.Api.Repositories;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;
using System.Linq;

namespace InteractiveCodeEditor.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _auth;
    private readonly IUserRepository _users;
    
    public AuthController(IAuthService auth, IUserRepository users) 
    { 
        _auth = auth;
        _users = users;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        try { var r = await _auth.RegisterAsync(dto); return Ok(new { success = true, data = r }); }
        catch (Exception ex) { return Ok(new { success = false, error = ex.Message }); }
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        try { var r = await _auth.LoginAsync(dto); return Ok(new { success = true, data = r }); }
        catch (Exception ex) { return Ok(new { success = false, error = ex.Message }); }
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh([FromBody] dynamic body)
    {
        try {
            string token = body?.refreshToken;
            var r = await _auth.RefreshTokenAsync(token);
            if (r == null) return Ok(new { success = false, error = "invalid refresh token" });
            return Ok(new { success = true, data = r });
        } catch (Exception ex) { return Ok(new { success = false, error = ex.Message }); }
    }

    [HttpGet("debug/users")]
    public async Task<IActionResult> DebugUsers()
    {
        var allUsers = await _users.GetAllAsync();
        return Ok(allUsers.Select(u => new { u.Id, u.Username, u.Email, u.PasswordHash }));
    }
}
