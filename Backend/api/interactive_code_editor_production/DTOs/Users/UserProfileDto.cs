namespace InteractiveCodeEditor.Api.DTOs.Users
{
    public class UserProfileDto
    {
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public int XP { get; set; }
        public int Level { get; set; }
        public string? ProfileImage { get; set; }
    }
}

