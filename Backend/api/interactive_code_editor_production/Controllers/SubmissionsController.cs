using InteractiveCodeEditor.Api.DTOs;
using InteractiveCodeEditor.Api.DTOs.Submissions;
using InteractiveCodeEditor.Api.Models;
using InteractiveCodeEditor.Api.Services;
using InteractiveCodeEditor.Api.Utils;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SubmissionsController : ControllerBase
    {
        private readonly ISubmissionService _svc;
        public SubmissionsController(ISubmissionService svc) { _svc = svc; }

        [HttpPost("execute")]
        public async Task<IActionResult> Execute([FromBody] RunSubmissionDto dto)
        {
            if (dto == null)
                return BadRequest(new { success = false, error = "Request body is required" });

            if (string.IsNullOrWhiteSpace(dto.Language))
                return BadRequest(new { success = false, error = "Language is required" });

            if (string.IsNullOrWhiteSpace(dto.Code))
                return BadRequest(new { success = false, error = "Code is required" });

            try
            {
                var wrappedCode = CodeWrapper.Wrap(dto.Language, dto.Code);

                if (dto.Tests?.Count > 0)
                {
                    var judge0Svc = HttpContext.RequestServices.GetRequiredService<IJudge0Service>();
                    
                    if (!Judge0Service.LanguageMap.ContainsKey(dto.Language.ToLowerInvariant()))
                    {
                        return Ok(new { success = false, error = $"Language {dto.Language} not supported" });
                    }

                    var results = new List<object>();
                    var allPassed = true;

                    foreach (var test in dto.Tests)
                    {
                        var judge0Request = new Judge0Request
                        {
                            SourceCode = wrappedCode,
                            LanguageId = Judge0Service.LanguageMap[dto.Language.ToLowerInvariant()],
                            Stdin = test.Input
                        };

                        var judge0Result = await judge0Svc.RunAsync(judge0Request);
                        var output = judge0Result.Stdout?.Trim() ?? "";
                        var expected = test.Expected?.Trim() ?? "";
                        
                        // Normalize JSON strings by removing spaces after commas and colons
                        var normalizedOutput = output.Replace(", ", ",").Replace(": ", ":");
                        var normalizedExpected = expected.Replace(", ", ",").Replace(": ", ":");
                        
                        var passed = normalizedOutput == normalizedExpected && judge0Result.StatusId != 6; // Pass if output matches and no compilation error
                        
                        if (!passed) allPassed = false;

                        results.Add(new
                        {
                            input = test.Input,
                            expected = test.Expected,
                            output = judge0Result.Stdout ?? "",
                            stdout = judge0Result.Stdout ?? "",
                            stderr = judge0Result.Stderr ?? "",
                            compile_output = judge0Result.CompileOutput ?? "",
                            status_id = judge0Result.StatusId,
                            message = judge0Result.Message ?? "",
                            passed = passed,
                            timeMs = (int)((judge0Result.Time ?? 0) * 1000)
                        });

                        // Stop on compilation error
                        if (judge0Result.StatusId == 6) break;
                    }

                    return Ok(new { 
                        success = true, 
                        data = new {
                            results = results,
                            passedAllTests = allPassed
                        }
                    });
                }

                return Ok(new { success = false, error = "No tests provided" });
            }
            catch (Exception ex)
            {
                // Log the actual error for debugging
                var logger = HttpContext.RequestServices.GetRequiredService<ILogger<SubmissionsController>>();
                logger.LogError(ex, "Error executing code: Language={Language}, Code length={CodeLength}", dto.Language, dto.Code?.Length ?? 0);
                return StatusCode(500, new { success = false, error = $"An error occurred while executing code: {ex.Message}" });
            }
        }

        [Authorize]
        [HttpPost("run")]
        public async Task<IActionResult> Run([FromBody] RunSubmissionDto dto)
        {
            if (dto == null)
                return BadRequest(new { success = false, error = "Request body is required" });

            if (string.IsNullOrWhiteSpace(dto.Language))
                return BadRequest(new { success = false, error = "Language is required" });

            if (string.IsNullOrWhiteSpace(dto.Code))
                return BadRequest(new { success = false, error = "Code is required" });

            try
            {
                // Get user ID from JWT token
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier) ?? User.FindFirst("sub") ?? User.FindFirst("id");
                if (userIdClaim == null || !Guid.TryParse(userIdClaim.Value, out var userId))
                {
                    return Unauthorized(new { success = false, error = "Invalid user token" });
                }

                var wrappedCode = CodeWrapper.Wrap(dto.Language, dto.Code);
                var judge0Svc = HttpContext.RequestServices.GetRequiredService<IJudge0Service>();
                
                if (!Judge0Service.LanguageMap.ContainsKey(dto.Language.ToLowerInvariant()))
                {
                    return Ok(new { success = false, error = $"Language {dto.Language} not supported" });
                }

                var results = new List<object>();
                var allPassed = true;

                // Get all test cases (including hidden ones) for submission
                var challengeSvc = HttpContext.RequestServices.GetRequiredService<IChallengeService>();
                var challenge = await challengeSvc.GetAsync(dto.ChallengeId);
                if (challenge == null)
                {
                    return Ok(new { success = false, error = "Challenge not found" });
                }

                var allTestCases = challenge.TestCases.ToList();
                if (allTestCases.Count > 0)
                {
                    foreach (var testCase in allTestCases)
                    {
                        var test = new { Input = testCase.Input, Expected = testCase.ExpectedOutput };
                        var judge0Request = new Judge0Request
                        {
                            SourceCode = wrappedCode,
                            LanguageId = Judge0Service.LanguageMap[dto.Language.ToLowerInvariant()],
                            Stdin = test.Input
                        };

                        var judge0Result = await judge0Svc.RunAsync(judge0Request);
                        var output = judge0Result.Stdout?.Trim() ?? "";
                        var expected = test.Expected?.Trim() ?? "";
                        
                        var normalizedOutput = output.Replace(", ", ",").Replace(": ", ":");
                        var normalizedExpected = expected.Replace(", ", ",").Replace(": ", ":");
                        
                        var passed = normalizedOutput == normalizedExpected && judge0Result.StatusId != 6;
                        
                        if (!passed && !testCase.IsHidden) allPassed = false;

                        results.Add(new
                        {
                            input = test.Input,
                            expected = test.Expected,
                            output = judge0Result.Stdout ?? "",
                            stdout = judge0Result.Stdout ?? "",
                            stderr = judge0Result.Stderr ?? "",
                            compile_output = judge0Result.CompileOutput ?? "",
                            status_id = judge0Result.StatusId,
                            message = judge0Result.Message ?? "",
                            passed = passed,
                            isHidden = testCase.IsHidden
                        });

                        if (judge0Result.StatusId == 6) break;
                    }
                }

                // Create submission record
                var submission = new Submission
                {
                    Id = Guid.NewGuid(),
                    UserId = userId,
                    ChallengeId = dto.ChallengeId,
                    Language = dto.Language,
                    Code = dto.Code,
                    PassedAllTests = allPassed,
                    SubmittedAt = DateTime.UtcNow
                };

                await _svc.AddAsync(submission);

                // Award XP only if this is the first time solving this challenge
                if (allPassed)
                {
                    var previousSubmissions = await _svc.ListByUserAsync(userId);
                    var existingSubmissions = previousSubmissions.Where(s => s.ChallengeId == dto.ChallengeId && s.Id != submission.Id).ToList();
                    
                    // Award XP only if this is the first time solving this challenge
                    if (!existingSubmissions.Any(s => s.PassedAllTests))
                    {
                        var userSvc = HttpContext.RequestServices.GetRequiredService<IUserService>();
                        await userSvc.AddXPAsync(userId, 10); // Award 10 XP for any solved challenge
                    }
                }

                return Ok(new { 
                    success = true, 
                    submissionId = submission.Id,
                    passedAllTests = allPassed,
                    results = results
                });
            }
            catch (Exception ex)
            {
                var logger = HttpContext.RequestServices.GetRequiredService<ILogger<SubmissionsController>>();
                logger.LogError(ex, "Error processing submission");
                return StatusCode(500, new { success = false, error = "An error occurred while processing your submission" });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> Get(Guid id)
        {
            if (id == Guid.Empty)
                return BadRequest(new { success = false, error = "Invalid submission ID" });

            try
            {
                var submission = await _svc.GetByIdAsync(id);
                if (submission == null)
                    return NotFound(new { success = false, error = "Submission not found" });

                return Ok(new { success = true, data = submission });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, error = "An error occurred while retrieving the submission" });
            }
        }

        [HttpGet("challenge/{challengeId}")]
        public async Task<IActionResult> ListByChallenge(Guid challengeId)
        {
            if (challengeId == Guid.Empty)
                return BadRequest(new { success = false, error = "Invalid challenge ID" });

            try
            {
                var submissions = await _svc.ListByChallengeAsync(challengeId);
                return Ok(new { success = true, data = submissions });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, error = "An error occurred while retrieving submissions" });
            }
        }

        [HttpGet("user/{userId}")]
        public async Task<IActionResult> ListByUser(Guid userId)
        {
            if (userId == Guid.Empty)
                return BadRequest(new { success = false, error = "Invalid user ID" });

            try
            {
                var submissions = await _svc.ListByUserAsync(userId);
                return Ok(new { success = true, data = submissions });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, error = "An error occurred while retrieving submissions" });
            }
        }

        [HttpGet("challenge/{challengeId}/solutions")]
        public async Task<IActionResult> GetSolutions(Guid challengeId)
        {
            if (challengeId == Guid.Empty)
                return BadRequest(new { success = false, error = "Invalid challenge ID" });

            try
            {
                var solutions = await _svc.GetSolutionsAsync(challengeId);
                return Ok(new { success = true, data = solutions });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, error = "An error occurred while retrieving solutions" });
            }
        }

        [HttpGet]
        public async Task<IActionResult> List()
        {
            try
            {
                var submissions = await _svc.ListAsync();
                return Ok(new { success = true, data = submissions });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, error = "An error occurred while retrieving submissions" });
            }
        }
    }
}
