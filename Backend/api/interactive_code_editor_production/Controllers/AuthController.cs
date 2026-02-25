using InteractiveCodeEditor.Api.DTOs.Auth;
using InteractiveCodeEditor.Api.Services;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _auth;
    public AuthController(IAuthService auth) { _auth = auth; }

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
}
