using InteractiveCodeEditor.Api.DTOs;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Services
{
    public interface IExecutorService
    {
        Task<ExecutionResultDto> ExecuteAsync(ExecutionRequestDto req);
    }
}
