using InteractiveCodeEditor.Api.Data;
using Microsoft.AspNetCore.Mvc;
using System.Linq;

namespace InteractiveCodeEditor.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LeaderboardController : ControllerBase
    {
        private readonly AppDbContext _db;
        public LeaderboardController(AppDbContext db) { _db = db; }

        [HttpGet]
        public IActionResult GetTop(int top = 50)
        {
            try
            {
                var topList = _db.Users
                    .Where(u => u.Role != "Admin")
                    .OrderByDescending(u => u.XP)
                    .Take(top)
                    .Select(u => new { u.Username, u.XP, u.Level, u.ProfileImage })
                    .ToList();
                return Ok(new { success = true, data = topList });
            }
            catch (System.Exception ex)
            {
                return Ok(new { success = false, error = ex.Message });
            }
        }
    }
}
