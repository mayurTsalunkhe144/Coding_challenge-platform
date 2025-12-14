using System;

namespace InteractiveCodeEditor.Api.Models
{
    public class ChallengeTestCase
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid ChallengeId { get; set; }
        public string Input { get; set; } = string.Empty;
        public string ExpectedOutput { get; set; } = string.Empty;
        public bool IsHidden { get; set; } = false;
    }
}
