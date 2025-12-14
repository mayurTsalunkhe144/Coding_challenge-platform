using InteractiveCodeEditor.Api.DTOs;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System;
using System.Net.Http;
using System.Net.Http.Json;
using System.Threading.Tasks;
using System.Text.Json.Serialization;
using System.ComponentModel.DataAnnotations;

namespace InteractiveCodeEditor.Api.Services
{
    public class ExecutorService : IExecutorService
    {
        private readonly HttpClient _http;
        private readonly string _executorUrl;
        private readonly ILogger<ExecutorService> _logger;
        private readonly int _timeoutSeconds;

        public ExecutorService(HttpClient http, IConfiguration config, ILogger<ExecutorService> logger)
        {
            _http = http ?? throw new ArgumentNullException(nameof(http));
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
            _executorUrl = config["CodeExecutor:Url"] ?? "http://localhost:8000";
            _timeoutSeconds = config.GetValue<int>("CodeExecutor:TimeoutSeconds", 30);
            _http.Timeout = TimeSpan.FromSeconds(_timeoutSeconds);
        }

        public async Task<ExecutionResultDto> ExecuteAsync(ExecutionRequestDto req)
        {
            if (req == null) throw new ArgumentNullException(nameof(req));
            if (string.IsNullOrWhiteSpace(req.Language)) throw new ValidationException("Language is required");
            if (string.IsNullOrWhiteSpace(req.Code)) throw new ValidationException("Code is required");

            try
            {
                var url = _executorUrl.TrimEnd('/') + "/run";
                
                var payload = new
                {
                    language = req.Language.ToLowerInvariant(),
                    code = req.Code,
                    tests = req.Tests?.Select(t => new { input = t.Input, expected = t.Expected }).ToList() ?? new List<object>().Select(x => new { input = "", expected = "" }).ToList(),
                    timeout = (double)req.Timeout,
                    memory_mb = req.MemoryMb
                };

                _logger.LogInformation("=== EXECUTOR REQUEST START ===");
                _logger.LogInformation("URL: {Url}", url);
                _logger.LogInformation("Language: {Language}", req.Language);
                _logger.LogInformation("Original Code: {Code}", req.Code);
                _logger.LogInformation("Payload: {Payload}", System.Text.Json.JsonSerializer.Serialize(payload));
                var resp = await _http.PostAsJsonAsync(url, payload);
                
                var responseContent = await resp.Content.ReadAsStringAsync();
                _logger.LogInformation("Engine response: {Response}", responseContent);
                _logger.LogInformation("=== EXECUTOR REQUEST END ===");
                
                if (!resp.IsSuccessStatusCode)
                {
                    var errorContent = await resp.Content.ReadAsStringAsync();
                    _logger.LogWarning("Executor returned non-success: {Status}, Content: {Content}", resp.StatusCode, errorContent);
                    return new ExecutionResultDto { CompileOutput = $"Executor HTTP {resp.StatusCode}: {errorContent}" };
                }

                // Reset content position for reading
                var responseStream = await resp.Content.ReadAsStreamAsync();
                responseStream.Position = 0;
                var engineResponse = await System.Text.Json.JsonSerializer.DeserializeAsync<EngineResponse>(responseStream);
                if (engineResponse == null) 
                {
                    _logger.LogWarning("Failed to deserialize engine response: {Content}", responseContent);
                    return new ExecutionResultDto { CompileOutput = "Invalid executor response" };
                }

                return new ExecutionResultDto
                {
                    CompileOutput = engineResponse.CompileOutput ?? string.Empty,
                    Results = engineResponse.Results?.Select(tr => new ExecutionTestResultDto
                    {
                        Input = tr.Input ?? string.Empty,
                        Expected = tr.Expected ?? string.Empty,
                        Stdout = tr.Stdout ?? string.Empty,
                        Stderr = tr.Stderr ?? string.Empty,
                        ExitCode = tr.ExitCode,
                        TimedOut = tr.TimedOut,
                        Passed = tr.Passed
                    }).ToList() ?? new List<ExecutionTestResultDto>()
                };
            }
            catch (HttpRequestException ex)
            {
                _logger.LogError(ex, "HTTP request to executor failed");
                return new ExecutionResultDto { CompileOutput = "Failed to connect to code executor. Please ensure the executor service is running." };
            }
            catch (TaskCanceledException ex) when (ex.InnerException is TimeoutException)
            {
                _logger.LogError(ex, "Executor request timed out");
                return new ExecutionResultDto { CompileOutput = "Code execution timed out" };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Executor call failed");
                return new ExecutionResultDto { CompileOutput = "Executor call failed: " + ex.Message };
            }
        }

        private sealed class EngineResponse
        {
            [JsonPropertyName("compile_output")]
            public string? CompileOutput { get; set; }

            [JsonPropertyName("results")]
            public List<EngineTestResult>? Results { get; set; }

            [JsonPropertyName("summary")]
            public EngineSummary? Summary { get; set; }
        }

        private sealed class EngineTestResult
        {
            [JsonPropertyName("input")]
            public string? Input { get; set; }

            [JsonPropertyName("expected")]
            public string? Expected { get; set; }

            [JsonPropertyName("stdout")]
            public string? Stdout { get; set; }

            [JsonPropertyName("stderr")]
            public string? Stderr { get; set; }

            [JsonPropertyName("exit_code")]
            public int ExitCode { get; set; }

            [JsonPropertyName("timed_out")]
            public bool TimedOut { get; set; }

            [JsonPropertyName("passed")]
            public bool Passed { get; set; }
        }

        private sealed class EngineSummary
        {
            [JsonPropertyName("total")]
            public int Total { get; set; }

            [JsonPropertyName("passed")]
            public int Passed { get; set; }

            [JsonPropertyName("failed")]
            public int Failed { get; set; }
        }

    }
}
