using InteractiveCodeEditor.Api.DTOs.Challenges;
using InteractiveCodeEditor.Api.Models;
using InteractiveCodeEditor.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ChallengesController : ControllerBase
    {
        private readonly IChallengeService _svc;
        public ChallengesController(IChallengeService svc) { _svc = svc; }

        [HttpGet]
        public async Task<IActionResult> List([FromQuery] Guid? userId = null) 
        { 
            try 
            { 
                var challenges = await _svc.ListAsync();
                
                if (userId.HasValue)
                {
                    var submissionSvc = HttpContext.RequestServices.GetRequiredService<ISubmissionService>();
                    var userSubmissions = await submissionSvc.ListByUserAsync(userId.Value);
                    var solvedChallengeIds = userSubmissions.Where(s => s.PassedAllTests).Select(s => s.ChallengeId).ToHashSet();
                    
                    var challengesWithSolved = challenges.Select(c => new 
                    {
                        c.Id,
                        c.Title,
                        c.Description,
                        c.Difficulty,
                        c.StarterCode,
                        c.TestCases,
                        IsSolved = solvedChallengeIds.Contains(c.Id)
                    });
                    
                    return Ok(new { success = true, data = challengesWithSolved });
                }
                
                return Ok(new { success = true, data = challenges }); 
            } 
            catch (Exception ex) 
            { 
                return Ok(new { success = false, error = ex.Message }); 
            } 
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> Get(Guid id) 
        { 
            try 
            { 
                var ch = await _svc.GetAsync(id); 
                if (ch == null) 
                    return Ok(new { success = false, error = "not found" }); 
                
                // Only return visible test cases for challenge details
                var visibleTestCases = ch.TestCases.Where(tc => !tc.IsHidden).ToList();
                var challengeWithVisibleTests = new 
                {
                    ch.Id,
                    ch.Title,
                    ch.Description,
                    ch.Difficulty,
                    ch.StarterCode,
                    TestCases = visibleTestCases
                };
                
                return Ok(new { success = true, data = challengeWithVisibleTests }); 
            } 
            catch (Exception ex) 
            { 
                return Ok(new { success = false, error = ex.Message }); 
            } 
        }

        [HttpGet("{id}/template/{language}")]
        public async Task<IActionResult> GetTemplate(Guid id, string language) { 
            try { 
                var template = await _svc.GetTemplateAsync(id, language);
                return Ok(new { success=true, data=new { template } }); 
            } catch (Exception ex) { 
                return Ok(new { success=false, error=ex.Message }); 
            } 
        }

        [Authorize(Roles="Admin")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateChallengeDto dto) { try { var ch = new Challenge { Title=dto.Title, Description=dto.Description, Difficulty=dto.Difficulty, StarterCode=dto.InitialCode }; foreach(var t in dto.TestCases) ch.TestCases.Add(new Models.ChallengeTestCase { Input=t.Input, ExpectedOutput=t.Expected }); await _svc.AddAsync(ch); return Ok(new { success=true, data=ch }); } catch(Exception ex) { return Ok(new { success=false, error=ex.Message }); } }
    }
}