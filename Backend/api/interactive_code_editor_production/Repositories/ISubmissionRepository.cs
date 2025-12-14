using InteractiveCodeEditor.Api.DTOs.Submission;
using InteractiveCodeEditor.Api.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Repositories
{
    public interface ISubmissionRepository
    {
        Task AddAsync(Submission s);
        Task DeleteAsync(Guid id);
        Task<Submission?> GetByIdAsync(Guid id);
        Task<IEnumerable<Submission>> ListByUserAsync(Guid userId);
        Task<IEnumerable<Submission>> ListByChallengeAsync(Guid challengeId);
        Task<IEnumerable<SubmissionListDto>> ListAsync();
        Task<IEnumerable<SolutionDto>> GetSolutionsAsync(Guid challengeId);
        Task SaveChangesAsync();
    }
}
