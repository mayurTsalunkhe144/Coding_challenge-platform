using InteractiveCodeEditor.Api.Models;
using System;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Services
{
    public interface IUserService
    {
        Task<User?> GetByIdAsync(Guid id);
        Task<User?> GetByEmailAsync(string email);
        Task<User?> GetByUsernameAsync(string username);
        Task<User?> UpdateProfileAsync(Guid id, string username, string email);
        Task AddXPAsync(Guid userId, int xp);
        Task<User?> UpdateProfileImageAsync(Guid userId, string imageUrl);
    }
}
