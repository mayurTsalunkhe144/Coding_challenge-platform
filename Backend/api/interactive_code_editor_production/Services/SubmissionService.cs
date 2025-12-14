using InteractiveCodeEditor.Api.DTOs.Submission;
using InteractiveCodeEditor.Api.Models;
using InteractiveCodeEditor.Api.Repositories;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Services
{
    public class SubmissionService : ISubmissionService
    {
        private readonly ISubmissionRepository _repo;
        
        public SubmissionService(ISubmissionRepository repo) 
        { 
            _repo = repo; 
        }
        
        public async Task<Submission> CreateSubmissionAsync(Submission s) 
        { 
            await _repo.AddAsync(s); 
            await _repo.SaveChangesAsync(); 
            return s; 
        }
        
        public async Task<Submission> AddAsync(Submission s)
        {
            await _repo.AddAsync(s);
            await _repo.SaveChangesAsync();
            return s;
        }
        
        public async Task DeleteAsync(Guid id)
        {
            await _repo.DeleteAsync(id);
            await _repo.SaveChangesAsync();
        }
        
        public async Task<Submission?> GetByIdAsync(Guid id) => await _repo.GetByIdAsync(id);
        public async Task<IEnumerable<Submission>> ListByUserAsync(Guid userId) => await _repo.ListByUserAsync(userId);
        public async Task<IEnumerable<Submission>> ListByChallengeAsync(Guid challengeId) => await _repo.ListByChallengeAsync(challengeId);
        public async Task<IEnumerable<SubmissionListDto>> ListAsync() => await _repo.ListAsync();
        public async Task<IEnumerable<SolutionDto>> GetSolutionsAsync(Guid challengeId) => await _repo.GetSolutionsAsync(challengeId);
    }
}
