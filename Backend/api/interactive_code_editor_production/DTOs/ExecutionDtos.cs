using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace InteractiveCodeEditor.Api.DTOs
{
    public class ExecutionTestDto
    {
        [JsonPropertyName("input")]
        public string Input { get; set; } = string.Empty;

        [JsonPropertyName("expected")]
        public string Expected { get; set; } = string.Empty;
    }

    public class ExecutionRequestDto
    {
        public string Language { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
        public List<ExecutionTestDto>? Tests { get; set; }
        public int Timeout { get; set; } = 3;
        public int MemoryMb { get; set; } = 128;
    }

    public class ExecutionTestResultDto
    {
        public string Input { get; set; } = string.Empty;
        public string Expected { get; set; } = string.Empty;

        [JsonPropertyName("stdout")]
        public string Stdout { get; set; } = string.Empty;

        [JsonPropertyName("output")]
        public string? OutputAlias { get; set; }

        [JsonPropertyName("stderr")]
        public string Stderr { get; set; } = string.Empty;

        [JsonPropertyName("exit_code")]
        public int ExitCode { get; set; }

        [JsonPropertyName("timed_out")]
        public bool TimedOut { get; set; }

        [JsonPropertyName("passed")]
        public bool Passed { get; set; }

        [JsonPropertyName("time_ms")]
        public double TimeMs { get; set; }
    }

    public class ExecutionSummaryDto
    {
        public int Total { get; set; }
        public int Passed { get; set; }
        public int Failed { get; set; }
    }

    public class ExecutionResultDto
    {
        [JsonPropertyName("compile_output")]
        public string CompileOutput { get; set; } = string.Empty;

        [JsonPropertyName("results")]
        public List<ExecutionTestResultDto> Results { get; set; } = new();

        [JsonPropertyName("summary")]
        public ExecutionSummaryDto? Summary { get; set; }
    }
}
