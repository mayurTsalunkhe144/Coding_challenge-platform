using InteractiveCodeEditor.Api.Data;
using InteractiveCodeEditor.Api.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Repositories
{
    public class SubmissionRepository : ISubmissionRepository
    {
        private readonly AppDbContext _db;
        public SubmissionRepository(AppDbContext db) { _db = db; }
        public async Task AddAsync(Submission s) => await _db.Submissions.AddAsync(s);
        public async Task DeleteAsync(Guid id) { var submission = await _db.Submissions.FindAsync(id); if (submission != null) _db.Submissions.Remove(submission); }
        public async Task<Submission?> GetByIdAsync(Guid id) => await _db.Submissions.Include(s => s.Results).Include(s => s.Challenge).FirstOrDefaultAsync(s => s.Id == id);
        public async Task<IEnumerable<Submission>> ListByUserAsync(Guid userId) => await _db.Submissions.Include(s => s.Challenge).Where(s => s.UserId == userId).OrderByDescending(s => s.SubmittedAt).ToListAsync();
        public async Task<IEnumerable<Submission>> ListByChallengeAsync(Guid challengeId) => await _db.Submissions.Where(s => s.ChallengeId == challengeId).ToListAsync();
        public async Task<IEnumerable<object>> ListAsync() => await _db.Submissions
            .Join(_db.Users, s => s.UserId, u => u.Id, (s, u) => new
            {
                s.Id,
                s.UserId,
                Username = u.Username,
                s.Language,
                s.PassedAllTests,
                s.SubmittedAt,
                s.ChallengeId
            })
            .OrderByDescending(s => s.SubmittedAt)
            .ToListAsync();
        
        public async Task<IEnumerable<object>> GetSolutionsAsync(Guid challengeId)
        {
            return await _db.Submissions
                .Where(s => s.ChallengeId == challengeId && s.PassedAllTests)
                .Join(_db.Users, s => s.UserId, u => u.Id, (s, u) => new
                {
                    s.Id,
                    s.UserId,
                    Username = u.Username,
                    ProfileImage = u.ProfileImage,
                    s.Language,
                    s.Code,
                    s.SubmittedAt,
                    s.PassedAllTests
                })
                .OrderByDescending(s => s.SubmittedAt)
                .ToListAsync();
        }
        
        public async Task SaveChangesAsync() => await _db.SaveChangesAsync();
    }
}
