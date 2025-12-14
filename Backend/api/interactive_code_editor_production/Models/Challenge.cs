using System;
using System.Collections.Generic;

namespace InteractiveCodeEditor.Api.Models
{
    public class Challenge
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Difficulty { get; set; } = "Easy";
        public string StarterCode { get; set; } = string.Empty;
        public string Tags { get; set; } = string.Empty;
        
        public ICollection<ChallengeTestCase> TestCases { get; set; } = new List<ChallengeTestCase>();
    }
}