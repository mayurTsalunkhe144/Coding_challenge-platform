using InteractiveCodeEditor.Api.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Repositories
{
    public interface IChallengeRepository
    {
        Task<Challenge?> GetByIdAsync(Guid id);
        Task<IEnumerable<Challenge>> ListAsync();
        Task AddAsync(Challenge c);
        Task SaveChangesAsync();
    }
}
