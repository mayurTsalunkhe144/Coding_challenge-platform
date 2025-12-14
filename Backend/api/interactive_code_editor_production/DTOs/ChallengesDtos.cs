using System;
using System.Collections.Generic;
namespace InteractiveCodeEditor.Api.DTOs.Challenges
{
    public class CreateChallengeDto { public string Title { get; set; } = string.Empty; public string Description { get; set; } = string.Empty; public string Difficulty { get; set; } = "Easy"; public string InitialCode { get; set; } = string.Empty; public string Tags { get; set; } = string.Empty; public List<InteractiveCodeEditor.Api.DTOs.ExecutionTestDto> TestCases { get; set; } = new(); }
}
