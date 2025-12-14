using System;

namespace InteractiveCodeEditor.Api.Models
{
    public class SubmissionResult
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid SubmissionId { get; set; }
        public string Input { get; set; } = string.Empty;
        public string Expected { get; set; } = string.Empty;
        public string Output { get; set; } = string.Empty;
        public bool Passed { get; set; }
        public double TimeMs { get; set; }
    }
}
