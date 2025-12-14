using InteractiveCodeEditor.Api.Data;
using InteractiveCodeEditor.Api.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly AppDbContext _db;
        public UserRepository(AppDbContext db) { _db = db; }
        public async Task AddAsync(User user) => await _db.Users.AddAsync(user);
        public async Task<User?> GetByIdAsync(Guid id) => await _db.Users.Include(u => u.Submissions).FirstOrDefaultAsync(u => u.Id == id);
        public async Task<User?> GetByUsernameAsync(string username) => await _db.Users.Include(u => u.Submissions).FirstOrDefaultAsync(u => u.Username == username);
        public async Task<User?> GetByEmailAsync(string email) => await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
        public async Task<IEnumerable<User>> GetAllAsync() => await _db.Users.ToListAsync();
        public async Task SaveChangesAsync() => await _db.SaveChangesAsync();
    }
}
