using System;
using System.Collections.Generic;

namespace InteractiveCodeEditor.Api.Models
{
    public class User
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string Role { get; set; } = "User";
        public int XP { get; set; } = 0;
        public int Level { get; set; } = 1;
        public string? ProfileImage { get; set; }
        public ICollection<Submission> Submissions { get; set; } = new List<Submission>();
        public GitHubConnection? GitHubConnection { get; set; }
        public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
    }
}
