using InteractiveCodeEditor.Api.DTOs;
using Microsoft.Extensions.Logging;
using System.Net.Http.Json;

namespace InteractiveCodeEditor.Api.Services
{
    public class Judge0Service : IJudge0Service
    {
        private readonly HttpClient _client;
        private readonly ILogger<Judge0Service> _logger;

        public static readonly Dictionary<string, int> LanguageMap = new()
        {
            { "python", 71 },
            { "java", 62 },
            { "c", 50 },
            { "cpp", 54 },
            { "javascript", 63 },
            { "go", 60 },
            { "csharp", 51 }
        };

        public Judge0Service(IHttpClientFactory factory, ILogger<Judge0Service> logger)
        {
            _client = factory.CreateClient("Judge0");
            _logger = logger;
        }

        public async Task<Judge0Response> RunAsync(Judge0Request request)
        {
            try
            {
                _logger.LogInformation("Sending request to Judge0 API");
                
                var response = await _client.PostAsJsonAsync(
                    "submissions/?base64_encoded=false&wait=true&fields=*",
                    request
                );

                response.EnsureSuccessStatusCode();
                var result = await response.Content.ReadFromJsonAsync<Judge0Response>();
                
                _logger.LogInformation("Judge0 response: Status={StatusId}, Time={Time}ms", 
                    result?.StatusId, result?.Time);

                return result ?? new Judge0Response();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Judge0 API call failed");
                return new Judge0Response 
                { 
                    StatusId = 13, // Internal Error
                    Stderr = "Judge0 API call failed: " + ex.Message 
                };
            }
        }
    }
}