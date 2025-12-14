namespace InteractiveCodeEditor.Api.DTOs.Submission
{
    public class SubmissionListDto
    {
        public Guid Id { get; set; }
        public Guid UserId { get; set; }
        public string Username { get; set; } = string.Empty;
        public string Language { get; set; } = string.Empty;
        public bool PassedAllTests { get; set; }
        public DateTime SubmittedAt { get; set; }
        public Guid ChallengeId { get; set; }
    }

    public class SolutionDto
    {
        public Guid Id { get; set; }
        public Guid UserId { get; set; }
        public string Username { get; set; } = string.Empty;
        public string? ProfileImage { get; set; }
        public string Language { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
        public DateTime SubmittedAt { get; set; }
        public bool PassedAllTests { get; set; }
    }
}
