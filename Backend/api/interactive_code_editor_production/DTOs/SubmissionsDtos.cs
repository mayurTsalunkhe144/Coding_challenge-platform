using System;
using System.Collections.Generic;
namespace InteractiveCodeEditor.Api.DTOs.Submissions
{
    public class RunSubmissionDto { public Guid ChallengeId { get; set; } public string Language { get; set; } = string.Empty; public string Code { get; set; } = string.Empty; public List<InteractiveCodeEditor.Api.DTOs.ExecutionTestDto>? Tests { get; set; } }
}
