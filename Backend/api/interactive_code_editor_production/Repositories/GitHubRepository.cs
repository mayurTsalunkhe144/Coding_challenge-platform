using InteractiveCodeEditor.Api.Data;
using InteractiveCodeEditor.Api.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Repositories
{
    public class GitHubRepository : IGitHubRepository
    {
        private readonly AppDbContext _db;
        public GitHubRepository(AppDbContext db) { _db = db; }
        public async Task<GitHubConnection?> GetByUserIdAsync(Guid userId) => await _db.GitHubConnections.FirstOrDefaultAsync(g => g.UserId == userId);
        public async Task AddOrUpdateAsync(GitHubConnection conn) { var e = await GetByUserIdAsync(conn.UserId); if (e==null) await _db.GitHubConnections.AddAsync(conn); else { e.AccessToken = conn.AccessToken; e.Username = conn.Username; } }
        public async Task SaveChangesAsync() => await _db.SaveChangesAsync();
    }
}
