using System;
using System.Collections.Generic;

namespace InteractiveCodeEditor.Api.Models
{
    public class Submission
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid UserId { get; set; }
        public Guid ChallengeId { get; set; }
        public string Language { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
        public bool PassedAllTests { get; set; }
        public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
        public ICollection<SubmissionResult> Results { get; set; } = new List<SubmissionResult>();
        
        // Navigation properties
        public User? User { get; set; }
        public Challenge? Challenge { get; set; }
    }
}
