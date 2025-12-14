using InteractiveCodeEditor.Api.DTOs;

namespace InteractiveCodeEditor.Api.Services
{
    public interface IJudge0Service
    {
        Task<Judge0Response> RunAsync(Judge0Request request);
    }
}