using InteractiveCodeEditor.Api.DTOs.Auth;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Services
{
    public interface IAuthService
    {
        Task<LoginResponseDto> RegisterAsync(RegisterDto dto);
        Task<LoginResponseDto> LoginAsync(LoginDto dto);
        Task<LoginResponseDto?> RefreshTokenAsync(string refreshToken);
    }
}
