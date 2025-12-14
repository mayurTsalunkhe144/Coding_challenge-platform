using InteractiveCodeEditor.Api.Models;
using System;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Repositories
{
    public interface IGitHubRepository
    {
        Task<GitHubConnection?> GetByUserIdAsync(Guid userId);
        Task AddOrUpdateAsync(GitHubConnection conn);
        Task SaveChangesAsync();
    }
}
