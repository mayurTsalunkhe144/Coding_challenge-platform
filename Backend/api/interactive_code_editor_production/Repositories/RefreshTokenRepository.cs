using InteractiveCodeEditor.Api.Data;
using InteractiveCodeEditor.Api.Models;
using Microsoft.EntityFrameworkCore;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Repositories
{
    public class RefreshTokenRepository : IRefreshTokenRepository
    {
        private readonly AppDbContext _db;
        public RefreshTokenRepository(AppDbContext db) { _db = db; }
        public async Task AddAsync(RefreshToken token) => await _db.RefreshTokens.AddAsync(token);
        public async Task<RefreshToken?> GetByTokenAsync(string token) => await _db.RefreshTokens.FirstOrDefaultAsync(t => t.Token == token);
        public async Task RevokeAsync(RefreshToken token) { token.Revoked = true; _db.RefreshTokens.Update(token); }
        public async Task SaveChangesAsync() => await _db.SaveChangesAsync();
    }
}
