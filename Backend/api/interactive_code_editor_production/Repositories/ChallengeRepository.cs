using InteractiveCodeEditor.Api.Data;
using InteractiveCodeEditor.Api.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Repositories
{
    public class ChallengeRepository : IChallengeRepository
    {
        private readonly AppDbContext _db;
        public ChallengeRepository(AppDbContext db) { _db = db; }
        public async Task AddAsync(Challenge c) => await _db.Challenges.AddAsync(c);
        public async Task<Challenge?> GetByIdAsync(Guid id) => await _db.Challenges.Include(ch => ch.TestCases).FirstOrDefaultAsync(ch => ch.Id == id);
        public async Task<IEnumerable<Challenge>> ListAsync() => await _db.Challenges.ToListAsync();
        public async Task SaveChangesAsync() => await _db.SaveChangesAsync();
    }
}
