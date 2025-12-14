using InteractiveCodeEditor.Api.DTOs.GitHub;
using InteractiveCodeEditor.Api.Models;
using InteractiveCodeEditor.Api.Repositories;
using InteractiveCodeEditor.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;

namespace InteractiveCodeEditor.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class GitHubController : ControllerBase
    {
        private readonly IGithubServiceInternal _github;
        private readonly IGitHubRepository _repo;
        public GitHubController(IGithubServiceInternal github, IGitHubRepository repo) { _github = github; _repo = repo; }

        [Authorize]
        [HttpPost("connect")]
        public async System.Threading.Tasks.Task<IActionResult> Connect([FromBody] GitHubConnectDto dto)
        {
            try
            {
                if (string.IsNullOrEmpty(dto.Code)) return Ok(new { success=false, error="code required" });
                var token = await _github.ExchangeCodeForTokenAsync(dto.Code);
                if (token==null) return Ok(new { success=false, error="exchange failed" });
                var info = await _github.GetUserInfoAsync(token);
                if (info==null) return Ok(new { success=false, error="user info failed" });
                var idClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(idClaim)) return Ok(new { success=false, error="user id missing" });
                var userId = Guid.Parse(idClaim);
                var conn = new GitHubConnection{ UserId = userId, AccessToken = token, Username = info.Value.login };
                await _repo.AddOrUpdateAsync(conn); await _repo.SaveChangesAsync();
                return Ok(new { success=true, username = info.Value.login });
            }
            catch(Exception ex) { return Ok(new { success=false, error=ex.Message }); }
        }

        [Authorize]
        [HttpGet("status")]
        public async System.Threading.Tasks.Task<IActionResult> Status()
        {
            try
            {
                var idClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(idClaim)) return Ok(new { success=false, error="user id missing" });
                var userId = Guid.Parse(idClaim);
                var conn = await _repo.GetByUserIdAsync(userId);
                if (conn==null) return Ok(new { success=true, connected=false });
                return Ok(new { success=true, connected=true, username = conn.Username });
            }
            catch(Exception ex) { return Ok(new { success=false, error=ex.Message }); }
        }
    }
}
