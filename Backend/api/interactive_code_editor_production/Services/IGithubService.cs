using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Services
{
    public interface IGithubService
    {
        Task<bool> CreateGistAsync(string token, string filename, string content);
    }

    public interface IGithubServiceInternal
    {
        Task<string?> ExchangeCodeForTokenAsync(string code);
        Task<(string login, long id)?> GetUserInfoAsync(string token);
    }
}
