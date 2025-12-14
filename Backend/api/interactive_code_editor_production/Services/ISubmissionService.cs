using InteractiveCodeEditor.Api.DTOs.Submission;
using InteractiveCodeEditor.Api.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Services
{
    public interface ISubmissionService
    {
        Task<Submission> CreateSubmissionAsync(Submission s);
        Task<Submission> AddAsync(Submission s);
        Task<Submission?> GetByIdAsync(Guid id);
        Task<IEnumerable<Submission>> ListByUserAsync(Guid userId);
        Task<IEnumerable<Submission>> ListByChallengeAsync(Guid challengeId);
        Task<IEnumerable<SubmissionListDto>> ListAsync();
        Task<IEnumerable<SolutionDto>> GetSolutionsAsync(Guid challengeId);
        Task DeleteAsync(Guid id);
    }
}
