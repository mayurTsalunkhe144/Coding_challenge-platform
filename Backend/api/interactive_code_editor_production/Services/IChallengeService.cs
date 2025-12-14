using InteractiveCodeEditor.Api.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Services
{
    public interface IChallengeService
    {
        Task<IEnumerable<Challenge>> ListAsync();
        Task<Challenge?> GetAsync(Guid id);
        Task AddAsync(Challenge c);
        Task<string> GetTemplateAsync(Guid challengeId, string language);
    }
}
