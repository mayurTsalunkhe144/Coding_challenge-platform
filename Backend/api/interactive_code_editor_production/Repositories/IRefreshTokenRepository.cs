using InteractiveCodeEditor.Api.Models;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Repositories
{
    public interface IRefreshTokenRepository
    {
        Task AddAsync(RefreshToken token);
        Task<RefreshToken?> GetByTokenAsync(string token);
        Task RevokeAsync(RefreshToken token);
        Task SaveChangesAsync();
    }
}
