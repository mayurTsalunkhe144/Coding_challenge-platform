using InteractiveCodeEditor.Api.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles="Admin")]
    public class AdminController : ControllerBase
    {
        private readonly IChallengeRepository _repo;
        public AdminController(IChallengeRepository repo) { _repo = repo; }

        [HttpPost("seed")]
        public async Task<IActionResult> Seed()
        {
            try { var c = new InteractiveCodeEditor.Api.Models.Challenge { Title="Hello", Description="Echo input", StarterCode="print(input())" }; await _repo.AddAsync(c); await _repo.SaveChangesAsync(); return Ok(new { success=true }); } catch(System.Exception ex) { return Ok(new { success=false, error=ex.Message }); }
        }
    }
}
