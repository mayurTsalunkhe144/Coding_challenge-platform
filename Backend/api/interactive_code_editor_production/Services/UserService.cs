using InteractiveCodeEditor.Api.Repositories;
using InteractiveCodeEditor.Api.Models;
using System;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Services
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _users;

        public UserService(IUserRepository users)
        {
            _users = users;
        }

        public async Task<User?> GetByIdAsync(Guid id) => await _users.GetByIdAsync(id);

        public async Task<User?> GetByEmailAsync(string email) => await _users.GetByEmailAsync(email);

        public async Task<User?> GetByUsernameAsync(string username) => await _users.GetByUsernameAsync(username);

        public async Task<User?> UpdateProfileAsync(Guid id, string username, string email)
        {
            var user = await _users.GetByIdAsync(id);
            if (user == null) return null;

            var usernameOwner = await _users.GetByUsernameAsync(username);
            if (usernameOwner != null && usernameOwner.Id != id)
                throw new InvalidOperationException("Username already taken");

            var emailOwner = await _users.GetByEmailAsync(email);
            if (emailOwner != null && emailOwner.Id != id)
                throw new InvalidOperationException("Email already taken");

            user.Username = username;
            user.Email = email;
            await _users.SaveChangesAsync();
            return user;
        }

        public async Task AddXPAsync(Guid userId, int xp)
        {
            var user = await _users.GetByIdAsync(userId);
            if (user != null)
            {
                user.XP += xp;
                user.Level = (user.XP / 100) + 1; // Level up every 100 XP
                await _users.SaveChangesAsync();
            }
        }

        public async Task<User?> UpdateProfileImageAsync(Guid userId, string imageUrl)
        {
            var user = await _users.GetByIdAsync(userId);
            if (user != null)
            {
                user.ProfileImage = imageUrl;
                await _users.SaveChangesAsync();
            }
            return user;
        }
    }
}
