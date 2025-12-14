using InteractiveCodeEditor.Api.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Repositories
{
    public interface IUserRepository
    {
        Task<User?> GetByUsernameAsync(string username);
        Task<User?> GetByIdAsync(Guid id);
        Task<User?> GetByEmailAsync(string email);
        Task<IEnumerable<User>> GetAllAsync();
        Task AddAsync(User user);
        Task SaveChangesAsync();
    }
}
